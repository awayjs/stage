import { ConfigManager } from '@awayjs/core';

export interface IStageSettings {
	PREF_WEBGL_VERSION: 1 | 2;
	USE_300_SHADERS_FOR_WEBGL2: boolean;
	ENABLE_MULTISAMPLE_TEXTURE: boolean;
	ENABLE_ANTIALIAS: boolean;
	PROFILE_CONTEXT_LOST: boolean;

	ENABLE_VAO: boolean;
	ENABLE_UNIFORM_CACHE: boolean;
	ENABLE_ASYNC_READ: boolean;

	ENABLE_PARSER_NATIVE_BITMAP: boolean;

	UNSAFE_USE_AUTOINDEXED_SAMPLER: boolean;

	UNSAFE_USE_AUTOINDEXED_ATTRIBUTES: boolean;

	UNSAFE_USE_SHADER_COMPOSER: boolean;

	USE_NON_NATIVE_BLEND: boolean;
}

export const Settings: IStageSettings = ConfigManager.instance.addStore<any>('stage', {
	/**
	 * @description Prefered WEBGL version, can be used for tracking degradation
	 * @default 2
	 */
	PREF_WEBGL_VERSION: 2,

	/**
	 * @description Use 300 es shaders for AGAL output in webgl2 mode
	 */
	USE_300_SHADERS_FOR_WEBGL2: true,

	/**
	 * @description Allow MSAA RenderTarget in Webgl2 mode
	 * @default true
	 */
	ENABLE_MULTISAMPLE_TEXTURE: true,

	/**
	 * @description Allow use Antialiasing on main (canvas) buffer
	 * @default true
	 */
	ENABLE_ANTIALIAS: true,

	/**
	* @description Insert Context Lost check command after commands that can potentially drop context
	 */
	PROFILE_CONTEXT_LOST: false,

	/**
	 * @description Allow use VAO if supported
	 */
	ENABLE_VAO: true,
	/**
	 * @description Allow cache a uniforms
	 */
	ENABLE_UNIFORM_CACHE: false,

	/**
	 * @description Allow async read from texture, used a fenceSync on WebGL2
	 */
	ENABLE_ASYNC_READ: true,

	/**
	 * @description Allow parsing via createImageBitmap on supported platforms
	 */
	ENABLE_PARSER_NATIVE_BITMAP: true,

	/**
	 * @description Use sampler index as index of SAMPLER2D location instead of name.
	 * This means that in shader with SAMPLER2D uniforms `uTex, uTex1` will be like `fs0, fs1`
	 * This required for bound texture by id instead of uniform name on AGAL pipeline
	 */
	UNSAFE_USE_AUTOINDEXED_SAMPLER: true,

	/**
	 * @description Use attribut index as index of any attribute location instead of name.
	 * This means that in shader with atrtributes `aPos, aUV` will be like `va0, va1`
	 * This required for bound attrs by index instead of name on AGAL pipeline
	 */
	UNSAFE_USE_AUTOINDEXED_ATTRIBUTES: true,

	/**
	 * @description use shader implemented blendModes in copyPixel filter pass
	 * when blend mode not supported in regular GL operation
	 * Has problems in some games
	 */
	UNSAFE_USE_SHADER_COMPOSER: true,

	/**
	 * @description Enable use of blendmodes that cannot be achived natively in WebGL,
	 * such as Overlay, Hardlight, Invert etc
	 */
	USE_NON_NATIVE_BLEND: false,
});

// console.debug('[Stage settings]', Settings);
