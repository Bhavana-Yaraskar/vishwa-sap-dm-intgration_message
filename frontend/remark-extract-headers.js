import { visitParents } from 'unist-util-visit-parents';
import { toString } from 'mdast-util-to-string';

export function remarkExtractHeaders() {
	return (tree, file) => {
		file.data.headers = [];
		let currentH2 = null;
		let headerCounter = 0;

		const generateId = (text, index) => {
			let id = text.toLowerCase().replace(/\s+/g, '-');
			id = id.replace(/[^a-z0-9_-]/g, '');
			id = id.replace(/^[0-9-]+/, '');
			id += `-${index}`;
			if (id === '') id = `header-${index}`;
			return id;
		};

		const getHeaderText = (node) => toString(node);

		const addIdToNode = (node, id) => {
			node.data = node.data || {};
			node.data.hProperties = node.data.hProperties || {};
			node.data.hProperties.id = id;
		};

		const addLinkToNode = (node, id) => {
			node.children.unshift({
				type: "link",
				url: `#${id}`,
				children: [{ type: "text", value: " 🔗" }],
			});
		};

		visitParents(tree, 'heading', (node, ancestors) => {
			const headerText = getHeaderText(node);

			console.log(headerText);

			if (node.depth === 2 || node.depth === 3) {
				headerCounter++;
				const headerId = generateId(headerText, headerCounter);
				addIdToNode(node, headerId);
				addLinkToNode(node, headerId);

				if (node.depth === 2) {
					currentH2 = { text: headerText, id: headerId, children: [] };
					file.data.headers.push(currentH2);
				} else if (node.depth === 3 && currentH2) {
					currentH2.children.push({ text: headerText, id: headerId });
				}
			}
		});

		if (!file.data.fm) file.data.fm = {};
		file.data.fm.headers = file.data.headers;
	};
}
