import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const schema = JSON.parse(
	fs.readFileSync(path.join(projectRoot, "jsoncanvas.schema.json"), "utf8"),
);
const sampleCanvas = JSON.parse(
	fs.readFileSync(path.join(projectRoot, "sample.canvas"), "utf8"),
);

const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(schema);

function baseNode(overrides: Record<string, unknown> = {}) {
	return {
		id: "node-1",
		type: "text",
		x: 0,
		y: 0,
		width: 200,
		height: 100,
		text: "Hello",
		...overrides,
	};
}

function baseEdge(overrides: Record<string, unknown> = {}) {
	return {
		id: "edge-1",
		fromNode: "node-1",
		toNode: "node-2",
		...overrides,
	};
}

test("accepts upstream sample.canvas", () => {
	assert.equal(validate(sampleCanvas), true, JSON.stringify(validate.errors));
});

test("accepts empty canvas", () => {
	assert.equal(validate({}), true, JSON.stringify(validate.errors));
});

test("accepts valid text, file, link, and group nodes", () => {
	const canvas = {
		nodes: [
			baseNode({ id: "t1", type: "text", text: "# Heading", x: -120, y: -40 }),
			{
				id: "f1",
				type: "file",
				x: 0,
				y: 0,
				width: 200,
				height: 100,
				file: "notes/readme.md",
			},
			{
				id: "f2",
				type: "file",
				x: 0,
				y: 0,
				width: 200,
				height: 100,
				file: "notes/readme.md",
				subpath: "#section",
			},
			{
				id: "l1",
				type: "link",
				x: 10,
				y: 20,
				width: 300,
				height: 150,
				url: "https://jsoncanvas.org",
			},
			{
				id: "g1",
				type: "group",
				x: -300,
				y: -200,
				width: 800,
				height: 600,
				label: "Group label",
				background: "assets/bg.png",
				backgroundStyle: "cover",
			},
			{
				id: "g2",
				type: "group",
				x: 0,
				y: 0,
				width: 100,
				height: 100,
				backgroundStyle: "ratio",
			},
			{
				id: "g3",
				type: "group",
				x: 0,
				y: 0,
				width: 100,
				height: 100,
				backgroundStyle: "repeat",
			},
		],
	};

	assert.equal(validate(canvas), true, JSON.stringify(validate.errors));
});

test("accepts valid minimal and full edges", () => {
	const canvas = {
		edges: [
			baseEdge(),
			baseEdge({
				id: "edge-2",
				fromSide: "right",
				fromEnd: "none",
				toSide: "left",
				toEnd: "arrow",
				color: "3",
				label: "connects",
			}),
		],
	};

	assert.equal(validate(canvas), true, JSON.stringify(validate.errors));
});

test("accepts valid preset and hex colors", () => {
	const validColors = [
		"1",
		"2",
		"3",
		"4",
		"5",
		"6",
		"#FF0000",
		"#00ffaa",
		"#123456",
	];

	for (const color of validColors) {
		assert.equal(
			validate({ nodes: [baseNode({ color })], edges: [baseEdge({ color })] }),
			true,
			`Expected color ${JSON.stringify(color)} to be valid: ${JSON.stringify(validate.errors)}`,
		);
	}
});

test("rejects numeric color presets", () => {
	for (const color of [1, 6]) {
		assert.equal(validate({ nodes: [baseNode({ color })] }), false);
		assert.equal(validate({ edges: [baseEdge({ color })] }), false);
	}
});

test("rejects invalid color strings", () => {
	const invalidColors = [
		"bad",
		"",
		"0",
		"7",
		"#FFF",
		"#GGGGGG",
		"FF0000",
		"#1234567",
	];

	for (const color of invalidColors) {
		assert.equal(
			validate({ nodes: [baseNode({ color })] }),
			false,
			`Expected color ${JSON.stringify(color)} to be rejected`,
		);
		assert.equal(
			validate({ edges: [baseEdge({ color })] }),
			false,
			`Expected edge color ${JSON.stringify(color)} to be rejected`,
		);
	}
});

test("rejects zero or negative node dimensions", () => {
	for (const patch of [
		{ width: 0 },
		{ width: -10 },
		{ height: 0 },
		{ height: -1 },
	]) {
		assert.equal(
			validate({ nodes: [baseNode(patch)] }),
			false,
			`Expected ${JSON.stringify(patch)} to be rejected`,
		);
	}
});

test("rejects non-integer coordinates and dimensions", () => {
	for (const patch of [
		{ x: 1.5 },
		{ y: -0.5 },
		{ width: 100.5 },
		{ height: 50.25 },
	]) {
		assert.equal(
			validate({ nodes: [baseNode(patch)] }),
			false,
			`Expected ${JSON.stringify(patch)} to be rejected`,
		);
	}
});

test("rejects empty IDs on nodes and edges", () => {
	assert.equal(validate({ nodes: [baseNode({ id: "" })] }), false);
	assert.equal(validate({ edges: [baseEdge({ id: "" })] }), false);
	assert.equal(validate({ edges: [baseEdge({ fromNode: "" })] }), false);
	assert.equal(validate({ edges: [baseEdge({ toNode: "" })] }), false);
});

test("rejects file node subpath without leading hash", () => {
	assert.equal(
		validate({
			nodes: [
				{
					id: "f1",
					type: "file",
					x: 0,
					y: 0,
					width: 200,
					height: 100,
					file: "readme.md",
					subpath: "heading",
				},
			],
		}),
		false,
	);
});

test("rejects nodes missing subtype required fields", () => {
	assert.equal(
		validate({
			nodes: [{ id: "t1", type: "text", x: 0, y: 0, width: 10, height: 10 }],
		}),
		false,
	);
	assert.equal(
		validate({
			nodes: [{ id: "f1", type: "file", x: 0, y: 0, width: 10, height: 10 }],
		}),
		false,
	);
	assert.equal(
		validate({
			nodes: [{ id: "l1", type: "link", x: 0, y: 0, width: 10, height: 10 }],
		}),
		false,
	);
});

test("rejects unknown additional properties on root, nodes, and edges", () => {
	assert.equal(validate({ extra: true }), false);
	assert.equal(validate({ nodes: [baseNode({ extra: true })] }), false);
	assert.equal(validate({ edges: [baseEdge({ extra: true })] }), false);
});
