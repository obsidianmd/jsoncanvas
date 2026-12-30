import fs from "fs";
import path, { dirname } from "path";
import { createGenerator, type Config } from "ts-json-schema-generator";
import { fileURLToPath } from "url";

const file = process.argv[2];
if (!file) {
	console.error("No file path provided");
	process.exit(1);
} else if (!fs.existsSync(file)) {
	console.error("Provided path does not exist");
	process.exit(1);
} else if (!fs.lstatSync(file).isFile()) {
	console.error("Provided path is not a file");
	process.exit(1);
} else if (!file.endsWith(".ts")) {
	console.error("Provided file is not a typescript file");
	process.exit(1);
}

const rawRootType = process.argv[3];
if (rawRootType !== undefined && rawRootType.trim().length === 0) {
	console.error("Root type cannot be empty");
	process.exit(1);
}
const rootType = rawRootType?.trim() || "JsonCanvas";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = path.resolve(__dirname, "../../");
const tsconfig = path.join(projectRoot, "tsconfig.json");

function generate(filePath: string, typeName: string = "JsonCanvas") {
	const inputPath = path.resolve(filePath);
	const config: Config = {
		path: inputPath,
		tsconfig,
		type: typeName,
		topRef: true,
		additionalProperties: false,
		sortProps: true,
	};

	const outputPath = path.join(projectRoot, "jsoncanvas.schema.json");
	const generator = createGenerator(config);
	const schema = generator.createSchema(config.type);
	const schemaString = JSON.stringify(schema, null, 2);
	fs.writeFileSync(outputPath, `${schemaString}\n`);
}

generate(file, rootType);
