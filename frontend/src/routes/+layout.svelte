<script>
	let { children } = $props();
</script>

<div class="top-border" aria-hidden="true"></div>
{@render children()}
<div class="bottom-border" aria-hidden="true"></div>

<style>
	/* Top and Bottom decorative borders */
	.top-border,
	.bottom-border {
		width: 100%;
		height: 15px;
		/* Prefer local asset; fallback to external URL */
		background-image: url('/bosch-border.png'), url('https://banvm034.apac.bosch.com/landingpage/cd_bosch_supergraphic.b580e4eb5f01914e.png');
		background-size: cover, cover;
		background-repeat: no-repeat, no-repeat;
		background-position: center, center;
		/* Visible fallback if image is blocked */
		background-color: #e6e9ee;
	}

	.top-border {
		/* Keep border fixed at the top visually if desired */
		position: sticky;
		top: 0;
		z-index: 10;
	}

	.bottom-border {
		margin-top: 1rem;
	}
</style>
