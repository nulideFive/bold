<?php get_header(); ?>
<main id="main" class="posts">
<section>
<?php if (is_home()) : ?><h1>Studio journal</h1><?php endif; ?>
<?php if (is_archive()) : the_archive_title('<h1>', '</h1>'); endif; ?>
<?php if (have_posts()) : while (have_posts()) : the_post(); ?>
<article id="post-<?php the_ID(); ?>">
<?php if (is_singular()) : ?>
<h1><?php the_title(); ?></h1>
<?php else : ?>
<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
<?php endif; ?>
<?php if (get_post_type() === 'post') : ?><p><?php echo esc_html(get_the_date()); ?></p><?php endif; ?>
<div class="post-content"><?php if (is_singular()) { the_content(); wp_link_pages(); } else { the_excerpt(); } ?></div>
</article>
<?php endwhile; the_posts_pagination(); else : ?>
<h2>No stories yet</h2><p>Fresh ideas are on the way. Check back soon.</p>
<?php endif; ?>
</section>
</main>
<?php get_footer(); ?>
