<?php

declare(strict_types=1);

/**
 * CodeIgniter 3 & 4 asset helper for Wakuframe.
 */

if (!function_exists('wk_asset_url')) {
    function wk_asset_url(string $file, string $basePath = 'vendor/wakuframe'): string
    {
        $cleanBase = trim($basePath, '/');
        $cleanFile = ltrim($file, '/');
        $relative = ($cleanBase !== '' ? $cleanBase . '/' : '') . $cleanFile;

        if (function_exists('base_url')) {
            return (string) base_url($relative);
        }

        return '/' . $relative;
    }
}

if (!function_exists('wk_css_tags')) {
    function wk_css_tags(
        string $theme = 'default',
        bool $minified = true,
        string $basePath = 'vendor/wakuframe'
    ): string {
        $cssFile = $minified ? 'wakuframe.min.css' : 'wakuframe.css';
        $tags = [
            '<link rel="stylesheet" href="' . htmlspecialchars(wk_asset_url($cssFile, $basePath), ENT_QUOTES, 'UTF-8') . '">',
        ];

        $normalizedTheme = strtolower(trim($theme));
        if (in_array($normalizedTheme, ['mint', 'dark'], true)) {
            $themeFile = 'themes/' . $normalizedTheme . ($minified ? '.min.css' : '.css');
            $tags[] = '<link rel="stylesheet" href="' . htmlspecialchars(wk_asset_url($themeFile, $basePath), ENT_QUOTES, 'UTF-8') . '">';
        }

        return implode("\n  ", $tags);
    }
}

if (!function_exists('wk_js_tag')) {
    function wk_js_tag(
        bool $minified = true,
        bool $defer = true,
        string $basePath = 'vendor/wakuframe'
    ): string {
        $jsFile = $minified ? 'wakuframe.min.js' : 'wakuframe.js';
        $deferAttr = $defer ? ' defer' : '';

        return '<script src="'
            . htmlspecialchars(wk_asset_url($jsFile, $basePath), ENT_QUOTES, 'UTF-8')
            . '"'
            . $deferAttr
            . '></script>';
    }
}
