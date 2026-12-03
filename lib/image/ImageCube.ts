import { ImageUtils } from '../utils/ImageUtils';

import { ImageBase } from './ImageBase';

import { ImageEvent } from '../events/ImageEvent';

export class ImageCube extends ImageBase {
	public static assetType: string = '[image ImageCube]';

	public _size: number;

	/**
	 *
	 * @returns {string}
	 */
	public get assetType(): string {
		return ImageCube.assetType;
	}

	/**
	 * The size of the cube bitmap in pixels.
	 */
	public get size(): number {
		return this._size;
	}

	public set size(value: number) {
		if (this._size == value)
			return;

		this._setSize(value);
	}

	/**
	 *
	 */
	constructor(size: number) {
		super();

		this._size = size;

		this._testDimensions();
	}

	public getImageType(): string {
		return 'cube';
	}

	/**
	 *
	 * @param width
	 * @param height
	 * @private
	 */
	public _setSize(size: number): void {
		const changed = this._size != size;

		if (changed)
			this.clear();

		this._size = size;

		this._testDimensions();

		if (changed)
			this.dispatchEvent(new ImageEvent(ImageEvent.INVALIDATE_SIZE, this));
	}

	/**
	 *
	 * @private
	 */
	private _testDimensions(): void {
		if (!ImageUtils.isDimensionValid(this._size))
			throw new Error('Invalid dimension: Width and height must be power of 2 and cannot exceed 2048');
	}
}

import { ContextGLTextureFormat } from '../base/ContextGLTextureFormat';

import { _Stage_ImageBase } from './ImageBase';
import { Stage } from '../Stage';

/**
 *
 * @class away.pool.GL_ImageCubeBase
 */
export class _Stage_ImageCube extends _Stage_ImageBase {
	/**
     *
     * @param context
     * @returns {ITexture}
     */
	protected _createTexture(): void {
		this._texture = (<Stage> this._pool).context.createCubeTexture((<ImageCube> this.image).size, ContextGLTextureFormat.BGRA, false);
	}
}
// MOVED TO LIB ROOT
// Stage.registerAbstraction(_Stage_ImageCube, ImageCube);