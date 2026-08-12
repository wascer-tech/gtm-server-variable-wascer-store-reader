# Wascer Store Read

A Google Tag Manager **server** variable that reads a single field from a
document in the Wascer Store, the key-value store inside your own server
container. It is the read side of
[Wascer Store Writer](https://github.com/wascer-tech/gtm-server-tag-wascer-store-writer).

Built by [Wascer](https://wascer.com) for the server containers we host, and free
for anyone to use.

## What the template does

1. Resolves to the value of one field in one document.
2. Takes the document id and the field name, and optionally a collection.
3. Returns `undefined` when the document or the field does not exist, so you can guard downstream tags with it.

## Installation

1. In your **server** container, open **Templates**, then **Variable Templates**,
   then **New**.
2. Open the three dot menu and choose **Import**.
3. Pick `template.tpl` from this repository and save.
4. Create a variable from the template and reference it from any tag in the container.

## Fields

| Field | Type | What it does |
|---|---|---|
| Document ID | Text | Id of the document to read. |
| Field Name | Text | Key inside the document whose value the variable returns. |
| Collection | Text (optional) | Collection the document belongs to. Falls back to the default collection. |

## Requirements

A Google Tag Manager **server** container.
Templates published by Wascer are tested against the container images we host.

## Support

Open an issue in this repository, or reach the team at
[wascer.com](https://wascer.com). If you host your server container with Wascer,
support is included in your plan.

## License

Apache License 2.0. See [LICENSE](LICENSE).
