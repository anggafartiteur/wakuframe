<?php

declare(strict_types=1);

namespace Wakuframe;

use InvalidArgumentException;
use RuntimeException;

/**
 * Resolves and publishes Wakuframe CSS, JS, and theme assets for PHP applications.
 */
final class Assets
{
    public const VERSION = '0.2.0';

    /** @var array<int, string> */
    private const ALLOWED_THEMES = ['default', 'mint', 'dark'];

    private string $basePath;
    private bool $minified;

    public function __construct(string $basePath = '/vendor/wakuframe', bool $minified = true)
    {
        $trimmed = rtrim($basePath, '/');
        $this->basePath = $trimmed === '' ? '' : $trimmed;
        $this->minified = $minified;
    }

    public function cssUrl(): string
    {
        $file = $this->minified ? 'wakuframe.min.css' : 'wakuframe.css';
        return $this->assetUrl($file);
    }

    public function coreCssUrl(): string
    {
        $file = $this->minified ? 'wakuframe-core.min.css' : 'wakuframe-core.css';
        return $this->assetUrl($file);
    }

    public function jsUrl(): string
    {
        $file = $this->minified ? 'wakuframe.min.js' : 'wakuframe.js';
        return $this->assetUrl($file);
    }

    public function themeCssUrl(string $theme): string
    {
        $normalized = self::normalizeTheme($theme);
        $ext = $this->minified ? '.min.css' : '.css';
        return $this->assetUrl('themes/' . $normalized . $ext);
    }

    public function componentCssUrl(string $component): string
    {
        $safe = self::sanitizeSegment($component);
        $ext = $this->minified ? '.min.css' : '.css';
        return $this->assetUrl('components/' . $safe . $ext);
    }

    public function cssTag(?string $theme = null): string
    {
        $tags = [
            sprintf('<link rel="stylesheet" href="%s">', self::escape($this->cssUrl())),
        ];

        if ($theme !== null && $theme !== '' && $theme !== 'default') {
            $tags[] = sprintf('<link rel="stylesheet" href="%s">', self::escape($this->themeCssUrl($theme)));
        }

        return implode("\n", $tags);
    }

    public function jsTag(bool $defer = true): string
    {
        $deferAttr = $defer ? ' defer' : '';
        return sprintf('<script src="%s"%s></script>', self::escape($this->jsUrl()), $deferAttr);
    }

    public function assetUrl(string $relativePath): string
    {
        $clean = ltrim($relativePath, '/');
        return ($this->basePath !== '' ? $this->basePath . '/' : '') . $clean;
    }

    /**
     * Copies compiled Wakuframe dist/ assets into a public target directory.
     *
     * @return array<int, string> Relative paths of copied files.
     */
    public static function publish(string $sourceDistDir, string $targetDir): array
    {
        $source = realpath($sourceDistDir);
        if ($source === false || !is_dir($source)) {
            throw new InvalidArgumentException(sprintf('Source dist directory does not exist: %s', $sourceDistDir));
        }

        if (!is_dir($targetDir) && !mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
            throw new RuntimeException(sprintf('Unable to create target directory: %s', $targetDir));
        }

        $target = realpath($targetDir);
        if ($target === false) {
            throw new RuntimeException(sprintf('Unable to resolve target directory: %s', $targetDir));
        }

        $copied = [];
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($source, \FilesystemIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::SELF_FIRST
        );

        foreach ($iterator as $item) {
            /** @var \SplFileInfo $item */
            $subPath = substr($item->getPathname(), strlen($source) + 1);
            $destPath = $target . DIRECTORY_SEPARATOR . $subPath;

            if ($item->isDir()) {
                if (!is_dir($destPath) && !mkdir($destPath, 0755, true) && !is_dir($destPath)) {
                    throw new RuntimeException(sprintf('Unable to create directory: %s', $destPath));
                }
                continue;
            }

            if (!copy($item->getPathname(), $destPath)) {
                throw new RuntimeException(sprintf('Failed to copy %s to %s', $item->getPathname(), $destPath));
            }
            $copied[] = str_replace('\\', '/', $subPath);
        }

        sort($copied);
        return $copied;
    }

    public static function normalizeTheme(string $theme): string
    {
        $normalized = strtolower(trim($theme));
        if (!in_array($normalized, self::ALLOWED_THEMES, true)) {
            throw new InvalidArgumentException(
                sprintf('Unsupported theme "%s". Expected one of: %s.', $theme, implode(', ', self::ALLOWED_THEMES))
            );
        }
        return $normalized;
    }

    private static function sanitizeSegment(string $segment): string
    {
        if (!preg_match('/^[a-z0-9-]+$/', $segment)) {
            throw new InvalidArgumentException(sprintf('Invalid asset segment "%s".', $segment));
        }
        return $segment;
    }

    private static function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
