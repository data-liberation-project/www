.PHONY: install build serve serve-future

install:
	npm install

build:
	npm run build

serve:
	npm run dev

serve-future:
	npm run dev:future
