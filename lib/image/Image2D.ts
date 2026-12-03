import { Rectangle } from '@awayjs/core';

import { ImageUtils } from '../utils/ImageUtils';

import { ImageBase } from './ImageBase';

import { ImageEvent } from '../events/ImageEvent';

export class Image2D extends ImageBase {
	public static assetType: string = '[image Image2D]';

	protected _rect: Rectangle;

	protected _alphaChannel: Uint8Array;

	protected _powerOfTwo: boolean = true;

	/**
	 *
	 * @returns {string}
	 */
	public get assetType(): string {
		return Image2D.assetType;
	}

	public getImageType(): string {
		return '2d';
	}

	/**
	 * The height of the image in pixels.
	 */
	public get height(): number {
		return this._rect.height;
	}

	public set height(value: number) {
		this._setSize(this._rect.width, value);
	}

	public get alphaChannel(): Uint8Array {
		return this._alphaChannel;
	}

	public set alphaChannel(value: Uint8Array) {
		this._alphaChannel = value;
	}

	/**
	 * The rectangle that defines the size and location of the bitmap image. The
	 * top and left of the rectangle are 0; the width and height are equal to the
	 * width and height in pixels of the BitmapData object.
	 */
	public get rect(): Rectangle {
		return this._rect;
	}

	/**
	 * The width of the bitmap image in pixels.
	 */
	public get width(): number {
		return this._rect.width;
	}

	public set width(value: number) {
		this._setSize(value, this._rect.height);
	}

	/**
	 *
	 */
	constructor(width: number, height: number, powerOfTwo: boolean = true) {
		super();

		this._rect = new Rectangle(0, 0, Math.round(width), Math.round(height));
		this._powerOfTwo = powerOfTwo;
		this._testDimensions();
	}

	/**
	 *
	 * @param width
	 * @param height
	 * @private
	 */
	public _setSize(width: number, height: number): void {
		width = Math.round(width);
		height = Math.round(height);

		if (this._rect.width == width && this._rect.height == height)
			return;

		this.clear();

		this._rect.width = width;
		this._rect.height = height;

		this._testDimensions();

		this.dispatchEvent(new ImageEvent(ImageEvent.INVALIDATE_SIZE, this));
	}

	/**
	 *
	 * @private
	 */
	private _testDimensions(): void {
		if (this._powerOfTwo && (!ImageUtils.isDimensionValid(this._rect.width) || !ImageUtils.isDimensionValid(this._rect.height)))
			throw new Error('Invalid dimension: Width and height must be power of 2 and cannot exceed 2048');
	}

	/**
	 * Enable POT texture size validation
	 * @returns {boolean}
	 */
	public get powerOfTwo(): boolean {
		return this._powerOfTwo;
	}

	public set powerOfTwo(value: boolean) {
		if (this._powerOfTwo == value) return;
		this._powerOfTwo = value;
		this._testDimensions();
	}
}

import { ContextGLTextureFormat } from '../base/ContextGLTextureFormat';

import { _Stage_ImageBase } from './ImageBase';
import { Stage } from '../Stage';

/**
 *
 * @class away.pool.ImageStateBase
 */
export class _Stage_Image2D extends _Stage_ImageBase {

	/**
     *
     * @param context
     * @returns {ITexture}
     */
	protected _createTexture(): void {
		const image: Image2D = <Image2D> this.image;
		this._texture = (<Stage> this._pool).context.createTexture(image.width, image.height, ContextGLTextureFormat.BGRA, true);
	}
}

// MOVED TO LIB INDEX
// Stage.registerAbstraction(_Stage_Image2D, Image2D);