/**
 * Close button of status messages (status-messages.html.twig).
 */
((Drupal, once) => {
  Drupal.behaviors.tramaMessages = {
    attach(context) {
      once('trama-messages', '[data-messages-close]', context).forEach((button) => {
        button.addEventListener('click', () => {
          button.closest('[data-drupal-message-type]')?.remove();
        });
      });
    },
  };
})(Drupal, once);
