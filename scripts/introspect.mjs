import { writeFile } from "node:fs/promises";

const endpoint = process.env.WP_GRAPHQL_ENDPOINT;
if (!endpoint) {
  console.error("WP_GRAPHQL_ENDPOINT is not set. Cannot introspect.");
  process.exit(1);
}

const res = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    query: `query IntrospectionQuery {
      __schema { queryType { name } mutationType { name } subscriptionType { name }
        types { ...FullType }
        directives { name description locations args { ...InputValue } } }
    }
    fragment FullType on __Type {
      kind name description
      fields(includeDeprecated: true) { name description args { ...InputValue } type { ...TypeRef } isDeprecated deprecationReason }
      inputFields { ...InputValue }
      interfaces { ...TypeRef }
      enumValues(includeDeprecated: true) { name description isDeprecated deprecationReason }
      possibleTypes { ...TypeRef }
    }
    fragment InputValue on __InputValue { name description type { ...TypeRef } defaultValue }
    fragment TypeRef on __Type { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name } } } } } } } }`,
  }),
});

const json = await res.json();
if (json.errors?.length) {
  console.error("Introspection failed:", json.errors);
  process.exit(1);
}

await writeFile(
  new URL("../schema.json", import.meta.url),
  JSON.stringify(json.data, null, 2),
);
console.log("Wrote schema.json from", endpoint);
