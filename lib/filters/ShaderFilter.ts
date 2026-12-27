import { Rectangle } from '@awayjs/core';
import { FilterBase } from './FilterBase';
import { IBitmapFilter, IBitmapFilterProps } from './IBitmapFilter';
import {
	IShaderFilterTexture,
	IShaderFilterUniform,
	ShaderFilterTask
} from './tasks/webgl/ShaderFilterTask';

export interface IShaderFilterProps extends IBitmapFilterProps {
	filterName: 'shader';
	fragmentGLSL: string;
	uniforms: IShaderFilterUniform[];
	extraTextures?: IShaderFilterTexture[];
	leftExt?: number;
	topExt?: number;
	rightExt?: number;
	bottomExt?: number;
	offsetX?: number;
	offsetY?: number;
	imageScale?: number;
}

export class ShaderFilter extends FilterBase implements IBitmapFilter<'shader', IShaderFilterProps> {
	public static readonly filterName = 'shader';

	private _task: ShaderFilterTask;
	private _leftExt: number = 0;
	private _topExt: number = 0;
	private _rightExt: number = 0;
	private _bottomExt: number = 0;

	public imageScale: number = 1;

	constructor(props?: Partial<IShaderFilterProps>) {
		super();
		this._task = new ShaderFilterTask();
		this.addTask(this._task);
		if (props) {
			this.applyProps(props);
		}
	}

	public applyProps(props?: Partial<IShaderFilterProps>): void {
		if (!props) return;
		this._leftExt = Math.max(0, props.leftExt || 0);
		this._topExt = Math.max(0, props.topExt || 0);
		this._rightExt = Math.max(0, props.rightExt || 0);
		this._bottomExt = Math.max(0, props.bottomExt || 0);
		this.imageScale = props.imageScale || 1;
		this._task.imageScale = this.imageScale;
		const s = this.imageScale || 1;
		this._task.offsetX = (props.offsetX !== undefined ? props.offsetX : -this._leftExt) * s;
		this._task.offsetY = (props.offsetY !== undefined ? props.offsetY : -this._topExt) * s;
		this._task.fragmentGLSL = props.fragmentGLSL || '';
		this._task.uniforms = props.uniforms || [];
		this._task.extraTextures = props.extraTextures || [];
	}

	public meashurePad(input: Rectangle, target: Rectangle = input): Rectangle {
		target.copyFrom(input);
		const s = this.imageScale || 1;
		const l = Math.ceil(this._leftExt * s);
		const t = Math.ceil(this._topExt * s);
		const r = Math.ceil(this._rightExt * s);
		const b = Math.ceil(this._bottomExt * s);
		target.x -= l;
		target.y -= t;
		target.width += l + r;
		target.height += t + b;
		return target;
	}
}
