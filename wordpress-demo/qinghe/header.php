<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="screen-reader-text" href="#main">Skip to content</a>
<header>
<a class="logo" href="<?php echo esc_url(home_url('/')); ?>"><span>✳</span>Qinghe.</a>
<nav aria-label="Main navigation"><a href="<?php echo esc_url(home_url('/#services')); ?>">Services</a><a href="<?php echo esc_url(home_url('/#work')); ?>">Our work</a><a href="<?php echo esc_url(home_url('/#about')); ?>">About</a></nav>
<a class="contact-link" href="mailto:hello@example.com">Let’s talk ↗</a>
</header>
