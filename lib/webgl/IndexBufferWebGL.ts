import { IIndexBuffer } from '../base/IIndexBuffer';
import { ContextWebGL } from './ContextWebGL';

export class IndexBufferWebGL implements IIndexBuffer {
	public static create(context: ContextWebGL, numIndices: number) {
		return new IndexBufferWebGL(context, numIndices);
	}

	private _gl: WebGLRenderingContext;
	private _numIndices: number;
	private _buffer: WebGLBuffer;
	private _lastMemoryUsage: number = 0;

	constructor(private _context: ContextWebGL, numIndices: number) {
		this._gl = _context._gl;
		this._buffer = this._gl.createBuffer();
		this._numIndices = numIndices;

		_context.stats.counter.index++;
	}

	public uploadFromArray(array: Uint16Array, startOffset: number = 0, _count: number): void {
		this.uploadFromByteArray(array.buffer, startOffset, _count);
	}

	public uploadFromByteArray(data: ArrayBuffer, startOffset: number = 0, _count: number): void {
		this._gl.bindBuffer(this._gl.ELEMENT_ARRAY_BUFFER, this._buffer);

		this._context.stats.memory.index -= this._lastMemoryUsage;
		this._lastMemoryUsage = data.byteLength - startOffset * 2;
		this._context.stats.memory.index += this._lastMemoryUsage;

		if (startOffset)
			this._gl.bufferSubData(this._gl.ELEMENT_ARRAY_BUFFER, startOffset * 2, data);
		else
			this._gl.bufferData(this._gl.ELEMENT_ARRAY_BUFFER, data, this._gl.STATIC_DRAW);
	}

	public dispose(): void {
		this._gl.deleteBuffer(this._buffer);
		this._buffer = null;

		this._context.stats.counter.index--;
		this._context.stats.memory.index -= this._lastMemoryUsage;

	}

	public get numIndices(): number {
		return this._numIndices;
	}

	public get glBuffer(): WebGLBuffer {
		return this._buffer;
	}
}