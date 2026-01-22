import { visitParents } from 'unist-util-visit-parents';
import { toString } from 'mdast-util-to-string';

export function remarkRemoveSkipTags() {
	return (tree, file) => {
		file.data.headers = [];

		const getHeaderText = (node) => toString(node);

		// Collect sections to remove
		const sectionsToRemove = [];

		visitParents(tree, 'heading', (node, ancestors) => {
			const headerText = getHeaderText(node);

			if (headerText.endsWith('#skip')) {
				const parent = ancestors[ancestors.length - 1];
				const startIndex = parent.children.indexOf(node);
				const headingDepth = node.depth;

				// Find end index: first heading with same or higher depth
				let endIndex = startIndex + 1;
				while (endIndex < parent.children.length) {
					const sibling = parent.children[endIndex];
					if (sibling.type === 'heading' && sibling.depth <= headingDepth) {
						break;
					}
					endIndex++;
				}

				// Collect for later removal
				sectionsToRemove.push({ parent, startIndex, endIndex });
				return;
			}
		});

		// Sort by startIndex ascending, then filter out nested (fully contained) sections
		sectionsToRemove.sort((a, b) => a.startIndex - b.startIndex);
		const filteredSections = [];
		for (let i = 0; i < sectionsToRemove.length; i++) {
			const current = sectionsToRemove[i];
			let isNested = false;
			for (let j = 0; j < filteredSections.length; j++) {
				const prev = filteredSections[j];
				if (
					current.parent === prev.parent &&
					current.startIndex >= prev.startIndex &&
					current.endIndex <= prev.endIndex
				) {
					isNested = true;
					break;
				}
			}
			if (!isNested) filteredSections.push(current);
		}

		// Remove sections in reverse order to avoid index shifting
		filteredSections.reverse().forEach(({ parent, startIndex, endIndex }) => {
			parent.children.splice(startIndex, endIndex - startIndex);
		});

		if (!file.data.fm) file.data.fm = {};
		file.data.fm.headers = file.data.headers;
	};
}
