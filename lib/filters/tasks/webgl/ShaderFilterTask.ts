import { ProjectionBase } from '@awayjs/core';
import { _Stage_Image2D, Image2D } from '../../../image';
import { Stage } from '../../../Stage';
import { ContextWebGL } from '../../../webgl/ContextWebGL';
import { ProgramWebGL } from '../../../webgl/ProgramWebGL';
import { TaskBaseWebGL } from './TaskBaseWebgGL';

export interface IShaderFilterUniform {
	name: string;
	values: number[];
}

export interface IShaderFilterTexture {
	index: number;
	width: number;
	height: number;
	data: Float32Array;
}

export class ShaderFilterTask extends TaskBaseWebGL {
	private _fragmentGLSL: string = '';
	private _uniforms: IShaderFilterUniform[] = [];
	private _extraTextures: IShaderFilterTexture[] = [];
	private _glTextures: (WebGLTexture | null)[] = [];
	private _glContext: WebGLRenderingContext | null = null;
	private _hasFloatTex: boolean = false;
	private _isWebGL2: boolean = false;

	public offsetX: number = 0;
	public offsetY: number = 0;
	public imageScale: number = 1;

	public get name(): string {
		return 'ShaderFilterTask';
	}

	public set fragmentGLSL(value: string) {
		const next = value || '';
		if (this._fragmentGLSL !== next) {
			this._fragmentGLSL = next;
			this._isValid = next.length > 0;
			this.invalidateProgram();
		}
	}

	public get fragmentGLSL(): string {
		return this._fragmentGLSL;
	}

	public set uniforms(value: IShaderFilterUniform[]) {
		this._uniforms = value || [];
	}

	public set extraTextures(value: IShaderFilterTexture[]) {
		this._extraTextures = value || [];
	}

	public getFragmentCode(): string {
		return this._fragmentGLSL;
	}

	public updateProgram(stage: Stage): void {
		if (!this._fragmentGLSL) {
			this._isValid = false;
			return;
		}
		if (this._program3D) {
			this._program3D.dispose();
		}
		try {
			this._program3D = <ProgramWebGL> stage.context.createProgram();
			this._program3D.name = this.name;
			this._program3D.uploadRaw(this.getVertexCode(), this.getFragmentCode());
			this._program3DInvalid = false;
			this._isValid = true;
		} catch (e) {
			this._program3D.dispose();
			this._program3D = null;
			this._program3DInvalid = false;
			this._isValid = false;
		}
	}

	private _ensureGL(stage: Stage): WebGLRenderingContext {
		const ctx = <ContextWebGL> stage.context;
		const gl = ctx._gl;
		if (this._glContext !== gl) {
			this._glTextures.length = 0;
			this._glContext = gl;
			this._isWebGL2 = ctx.glVersion === 2;
			this._hasFloatTex = this._isWebGL2 || !!gl.getExtension('OES_texture_float');
		}
		return gl;
	}

	private _uploadExtraTexture(gl: WebGLRenderingContext, slot: number, tex: IShaderFilterTexture): WebGLTexture {
		let glTex = this._glTextures[slot] || null;
		if (!glTex) {
			glTex = gl.createTexture();
			this._glTextures[slot] = glTex;
		}
		gl.activeTexture(gl.TEXTURE0 + tex.index);
		gl.bindTexture(gl.TEXTURE_2D, glTex);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);

		if (this._hasFloatTex) {
			const internalFmt = this._isWebGL2 ? (<WebGL2RenderingContext> gl).RGBA32F : gl.RGBA;
			gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, tex.width, tex.height, 0, gl.RGBA, gl.FLOAT, tex.data);
		} else {
			const count = tex.width * tex.height * 4;
			const u8 = new Uint8Array(count);
			const d = tex.data;
			for (let i = 0; i < count; i++) {
				const v = d[i];
				u8[i] = v <= 0 ? 0 : (v >= 1 ? 255 : Math.round(v * 255));
			}
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tex.width, tex.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, u8);
		}
		return glTex;
	}

	public activate(stage: Stage, _projection?: ProjectionBase, _depthTexture?: Image2D): void {
		if (!this._program3D) return;
		this.computeVertexData();

		const p = this._program3D;
		const input = this.inputRect;
		const dest = this.destRect;
		const source = this._source;

		stage.abstractions.getAbstraction<_Stage_Image2D>(source).activate(0);
		p.uploadUniform('uTexMatrix', this._vertexConstantData);

		p.uploadUniform('uTex0', 0);
		// Input 0 lives in the padded cache; shift its rect by the same origin offset.
		p.uploadUniform('uTexRect0', [input.x - this.offsetX, input.y - this.offsetY, input.width, input.height]);
		p.uploadUniform('uTexInvSize0', [1 / source.width, 1 / source.height]);

		p.uploadUniform('uCoordOffset', [this.offsetX - dest.x, this.offsetY - dest.y]);
		p.uploadUniform('uCoordXform0', [1, 0, 0, 1]);
		p.uploadUniform('uCoordXform1', [0, 0]);
		p.uploadUniform('uQuantize8', 1.0);

		for (let i = 0; i < this._uniforms.length; i++) {
			const u = this._uniforms[i];
			p.uploadUniform(u.name, u.values);
		}

		if (this._extraTextures.length > 0) {
			const gl = this._ensureGL(stage);
			for (let i = 0; i < this._extraTextures.length; i++) {
				const tex = this._extraTextures[i];
				if (!tex || tex.width <= 0 || tex.height <= 0) continue;
				this._uploadExtraTexture(gl, i, tex);
				p.uploadUniform('uTex' + tex.index, tex.index);
				p.uploadUniform('uTexRect' + tex.index, [0, 0, tex.width, tex.height]);
				p.uploadUniform('uTexInvSize' + tex.index, [1 / tex.width, 1 / tex.height]);
			}
			gl.activeTexture(gl.TEXTURE0);
		}
	}

	public deactivate(stage: Stage): void {
		if (this._extraTextures.length > 0 && this._glContext) {
			const gl = this._glContext;
			for (let i = 0; i < this._extraTextures.length; i++) {
				const tex = this._extraTextures[i];
				if (!tex) continue;
				gl.activeTexture(gl.TEXTURE0 + tex.index);
				gl.bindTexture(gl.TEXTURE_2D, null);
			}
			gl.activeTexture(gl.TEXTURE0);
		}
	}

	public dispose(): void {
		if (this._glContext) {
			for (let i = 0; i < this._glTextures.length; i++) {
				if (this._glTextures[i]) {
					this._glContext.deleteTexture(this._glTextures[i]);
				}
			}
			this._glTextures.length = 0;
			this._glContext = null;
		}
		super.dispose();
	}
}
