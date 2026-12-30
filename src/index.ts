/**
 * Top-level interface for the JSON Canvas Spec
 */
export interface JsonCanvas {
	/**
	 * Optional array of nodes in ascending order by z-index (first below, last on top)
	 */
	nodes?: AllNodes[];
	/**
	 * Optional array of edges connecting nodes
	 */
	edges?: Edge[];
}

export default JsonCanvas;

/**
 * Base node interface for common attributes
 */
export interface CanvasNode {
	/**
	 * Unique identifier for the node within the canvas (uniqueness is enforced by validators outside JSON Schema)
	 * @minLength 1
	 */
	id: string;
	type: "text" | "file" | "link" | "group";
	/**
	 * The x position of the node in pixels
	 * @asType integer
	 */
	x: number;
	/**
	 * The y position of the node in pixels
	 * @asType integer
	 */
	y: number;
	/**
	 * The width of the node in pixels
	 * @asType integer
	 * @minimum 1
	 */
	width: number;
	/**
	 * The height of the node in pixels
	 * @asType integer
	 * @minimum 1
	 */
	height: number;
	color?: CanvasColor;
}

/**
 * Extended node interface for TextNode type
 */
export interface TextNode extends CanvasNode {
	type: "text";
	/**
	 * Text content with Markdown syntax
	 */
	text: string;
}

/**
 * Extended node interface for FileNode type
 */
export interface FileNode extends CanvasNode {
	type: "file";
	/**
	 * Path to the file
	 */
	file: string;
	/**
	 * Optional subpath within the file that may link to a heading or block. Always starts with `#`.
	 * @pattern ^#
	 */
	subpath?: string;
}

/**
 * Extended node interface for LinkNode type
 */
export interface LinkNode extends CanvasNode {
	type: "link";
	/**
	 * URL the node references
	 */
	url: string;
}

/**
 * Extended node interface for GroupNode type
 */
export interface GroupNode extends CanvasNode {
	type: "group";
	/**
	 * Optional text label for the group
	 */
	label?: string;
	/**
	 * Optional path to a background image
	 */
	background?: string;
	/**
	 * Optional rendering style of the background
	 */
	backgroundStyle?: "cover" | "ratio" | "repeat";
}

/**
 * Union type for all node types
 */
export type AllNodes = TextNode | FileNode | LinkNode | GroupNode;

/**
 * Edge interface for connections between nodes
 */
export interface Edge {
	/**
	 * Unique identifier for the edge within the canvas (uniqueness is enforced by validators outside JSON Schema)
	 * @minLength 1
	 */
	id: string;
	/**
	 * The node `id` where the connection starts (referential integrity is enforced by validators outside JSON Schema)
	 * @minLength 1
	 */
	fromNode: string;
	/**
	 * Optional side of the node where the edge starts
	 */
	fromSide?: "top" | "right" | "bottom" | "left";
	/**
	 * Optional shape of the endpoint at the edge start
	 * @default "none"
	 */
	fromEnd?: "none" | "arrow";
	/**
	 * The node `id` where the connection ends (referential integrity is enforced by validators outside JSON Schema)
	 * @minLength 1
	 */
	toNode: string;
	/**
	 * Optional side of the node where the edge ends
	 */
	toSide?: "top" | "right" | "bottom" | "left";
	/**
	 * Optional shape of the endpoint at the edge end
	 * @default "arrow"
	 */
	toEnd?: "none" | "arrow";
	color?: CanvasColor;
	/**
	 * Optional label for the edge
	 */
	label?: string;
}

/**
 * Preset color string mapped by applications to their colour scheme:
 * - "1" red
 * - "2" orange
 * - "3" yellow
 * - "4" green
 * - "5" cyan
 * - "6" purple
 */
export type CanvasPresetColor = "1" | "2" | "3" | "4" | "5" | "6";

/**
 * Hex color string in the form `#RRGGBB`
 * @pattern ^#[0-9a-fA-F]{6}$
 */
export type HexColor = `#${string}`;

/**
 * Type for color, either a preset color string ("1" to "6") or a 6-digit hex color string
 */
export type CanvasColor = CanvasPresetColor | HexColor;
