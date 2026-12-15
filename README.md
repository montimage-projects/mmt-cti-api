# mmt-cti
This repository implements a set of RESTful APIs that are used to communicate with MMT-CTI platform.

Its [Swagger](https://swagger.io/) description is available [here](./cti-checker/CTI-IPswagger.json).

<img src="cti-checker/imgs/swagger.png"/>

## LLM-based CTI platform

[`cti-llm/`](./cti-llm) holds the full-stack CTI admin platform (React UI, Node.js API, MongoDB, Ollama LLM) that consumes this API's data. See its [README](./cti-llm/README.md).
