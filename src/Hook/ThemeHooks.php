<?php

declare(strict_types=1);

namespace Drupal\trama\Hook;

use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Extension\ModuleHandlerInterface;
use Drupal\Core\Extension\ThemeExtensionList;
use Drupal\Core\Hook\Attribute\Hook;
use Drupal\Core\Language\LanguageInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Drupal\Core\Path\PathMatcherInterface;
use Drupal\Core\Routing\RouteMatchInterface;
use Drupal\Core\Url;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

/**
 * Hook implementations for the Trama theme.
 */
final class ThemeHooks {

  /**
   * Machine name of this theme (rewritten by the starterkit generator).
   */
  private const THEME = 'trama';

  /**
   * Field types whose output is editor content (gets the .rich-text class).
   */
  private const RICH_TEXT_FIELD_TYPES = ['text', 'text_long', 'text_with_summary'];

  /**
   * Routes whose main content manages its own width (full-bleed layout).
   *
   * Canvas pages are composed of sections that span the whole viewport; node
   * pages get their container from node.html.twig.
   */
  private const FULL_BLEED_ROUTES = ['entity.canvas_page.canonical', 'entity.node.canonical'];

  /**
   * Page "chrome" blocks kept aligned with the content on full-bleed pages.
   */
  private const CONTAINED_BLOCKS = [
    'page_title_block',
    'system_messages_block',
    'local_tasks_block',
    'local_actions_block',
    'system_breadcrumb_block',
    'help_block',
  ];

  public function __construct(
    private readonly RouteMatchInterface $routeMatch,
    private readonly ThemeExtensionList $themeExtensionList,
    private readonly LanguageManagerInterface $languageManager,
    private readonly RequestStack $requestStack,
    private readonly ConfigFactoryInterface $configFactory,
    private readonly ModuleHandlerInterface $moduleHandler,
    private readonly PathMatcherInterface $pathMatcher,
  ) {}

  /**
   * Implements hook_preprocess_HOOK() for page templates.
   *
   * - full_bleed: the main content is not wrapped in a container.
   * - site_name: for the footer copyright.
   * - status_code / search_url: for page--4xx.html.twig.
   */
  #[Hook('preprocess_page')]
  public function preprocessPage(array &$variables): void {
    $variables['full_bleed'] = $this->isFullBleed();
    $variables['site_name'] = $this->configFactory->get('system.site')->get('name');
    $variables['#cache']['tags'][] = 'config:system.site';

    $exception = $this->requestStack->getCurrentRequest()?->attributes->get('exception');
    if ($exception instanceof HttpExceptionInterface) {
      $variables['status_code'] = $exception->getStatusCode();
    }
    if ($this->moduleHandler->moduleExists('search')) {
      $variables['search_url'] = Url::fromRoute('search.view')->toString();
    }
  }

  /**
   * Implements hook_preprocess_HOOK() for block templates.
   *
   * - contained: on full-bleed pages, page chrome blocks (title, messages,
   *   tabs…) get the container classes (see block.html.twig).
   * - hidden: the page title block is not printed on the front page.
   */
  #[Hook('preprocess_block')]
  public function preprocessBlock(array &$variables): void {
    $plugin_id = $variables['plugin_id'] ?? '';
    $variables['contained'] = in_array($plugin_id, self::CONTAINED_BLOCKS, TRUE)
      && $this->isFullBleed();

    // The front page opens with its own heading (a hero in Canvas): the page
    // title block would print a second h1 with the page name.
    if ($plugin_id === 'page_title_block') {
      $variables['#cache']['contexts'][] = 'url.path.is_front';
      $variables['hidden'] = !empty($variables['hidden']) || $this->pathMatcher->isFrontPage();
    }
  }

  /**
   * Implements hook_theme_suggestions_HOOK_alter() for taxonomy terms.
   *
   * Core suggests templates per vocabulary and per term only; nodes also get
   * them per view mode. Adds taxonomy-term--VIEW-MODE and
   * taxonomy-term--VOCABULARY--VIEW-MODE, as for nodes.
   */
  #[Hook('theme_suggestions_taxonomy_term_alter')]
  public function themeSuggestionsTaxonomyTermAlter(array &$suggestions, array $variables): void {
    $term = $variables['elements']['#taxonomy_term'] ?? NULL;
    $view_mode = strtr($variables['elements']['#view_mode'] ?? '', '.', '_');
    if (!$term || $view_mode === '') {
      return;
    }
    $suggestions[] = 'taxonomy_term__' . $view_mode;
    $suggestions[] = 'taxonomy_term__' . $term->bundle() . '__' . $view_mode;
  }

  /**
   * Implements hook_page_attachments_alter().
   *
   * - Attaches the motion library on public routes only, never in Canvas
   *   (editor, component previews and page previews use canvas.* routes).
   * - Adds font preload/preconnect links declared in the info file.
   */
  #[Hook('page_attachments_alter')]
  public function pageAttachmentsAlter(array &$attachments): void {
    $attachments['#cache']['contexts'][] = 'route.name';
    $route_name = (string) $this->routeMatch->getRouteName();
    if (!str_starts_with($route_name, 'canvas.')) {
      $attachments['#attached']['library'][] = self::THEME . '/motion';
    }

    $fonts = $this->themeExtensionList->getExtensionInfo(self::THEME)[self::THEME]['fonts'] ?? [];
    $base = $this->requestStack->getCurrentRequest()?->getBasePath() . '/' . $this->themeExtensionList->getPath(self::THEME) . '/';

    foreach ($fonts['preconnect'] ?? [] as $origin) {
      $attachments['#attached']['html_head_link'][] = [
        ['rel' => 'preconnect', 'href' => $origin, 'crossorigin' => 'anonymous'],
      ];
    }
    foreach ($fonts['preload'] ?? [] as $file) {
      $attachments['#attached']['html_head_link'][] = [
        [
          'rel' => 'preload',
          'href' => $base . ltrim($file, '/'),
          'as' => 'font',
          'type' => 'font/woff2',
          'crossorigin' => 'anonymous',
        ],
      ];
    }
  }

  /**
   * Implements hook_preprocess_HOOK() for field templates.
   *
   * Formatted text fields get the .rich-text class (src/css/base/rich-text.css)
   * without three nearly identical templates.
   */
  #[Hook('preprocess_field')]
  public function preprocessField(array &$variables): void {
    if (in_array($variables['field_type'] ?? '', self::RICH_TEXT_FIELD_TYPES, TRUE)) {
      $variables['attributes']['class'][] = 'rich-text';
    }
  }

  /**
   * Implements hook_preprocess_HOOK() for the language switcher links.
   *
   * Short visible labels (IT / EN), full language name kept for assistive
   * technologies, current language flagged for the template.
   */
  #[Hook('preprocess_links__language_block')]
  public function preprocessLinksLanguageBlock(array &$variables): void {
    $current = $this->languageManager->getCurrentLanguage(LanguageInterface::TYPE_INTERFACE)->getId();
    foreach ($variables['links'] as $langcode => &$item) {
      $code = mb_strtoupper((string) $langcode);
      $name = $item['text'] ?? $code;
      $item['langcode'] = $langcode;
      $item['is_current'] = $langcode === $current;
      // Visible short code, full language name for screen readers.
      $item['label'] = [
        'code' => [
          '#plain_text' => $code,
          '#prefix' => '<span aria-hidden="true">',
          '#suffix' => '</span>',
        ],
        'name' => [
          '#plain_text' => (string) $name,
          '#prefix' => '<span class="visually-hidden">',
          '#suffix' => '</span>',
        ],
      ];
      if (isset($item['link'])) {
        $item['link']['#title'] = $item['label'];
        $item['link']['#options']['attributes']['lang'] = $langcode;
        $item['link']['#options']['attributes']['class'][] = 'language-switcher__link';
      }
    }
  }

  /**
   * Whether the current route uses the full-bleed layout.
   */
  private function isFullBleed(): bool {
    return in_array($this->routeMatch->getRouteName(), self::FULL_BLEED_ROUTES, TRUE);
  }

}
