export function scrollToSection(sectionId: string) {
	const element = document.getElementById(sectionId);
	if (element) {
		const headerOffset = 80;
		const elementPosition = element.getBoundingClientRect().top;
		const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

		window.scrollTo({
			top: offsetPosition,
			behavior: 'smooth'
		});
	}
}

export function initSmoothScrolling() {
	document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
		anchor.addEventListener('click', function (this: HTMLAnchorElement, e: Event) {
			e.preventDefault();
			const targetId = this.getAttribute('href')?.substring(1);
			if (targetId) {
				scrollToSection(targetId);
			}
		});
	});

	if (window.location.hash) {
		const targetId = window.location.hash.substring(1);
		setTimeout(() => scrollToSection(targetId), 100);
	}
}
