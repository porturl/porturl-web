# Changelog

## [0.3.0](https://github.com/porturl/porturl-web/compare/v0.2.13...v0.3.0) (2027-01-01)


### Features

* allow external configuration using env.js, add github workflows (release-please, build + release pipeline, add docker build ([9e18436](https://github.com/porturl/porturl-web/commit/9e18436ba522b1103d9a84c1621c0884b148f570))
* automatically redirect to keycloak without session ([696b981](https://github.com/porturl/porturl-web/commit/696b98121ee3b90c0ded8cea3451a3068110f04f))
* icon fetching from slfh.st or the favicon of the app itself ([5a668d0](https://github.com/porturl/porturl-web/commit/5a668d06ab214a883f6d2b278600a7975962f19c))
* improve responsive layout, fix deprecated mui grid properties ([b4cacf2](https://github.com/porturl/porturl-web/commit/b4cacf21eb3ffa17d66d5c2347a71a0032e9160d))
* improve theming ([629d92e](https://github.com/porturl/porturl-web/commit/629d92e8889e9cf895157c3ad3e20ed6e941fc6c))
* list/grid mode ([966541f](https://github.com/porturl/porturl-web/commit/966541f090ea6c0e7d416221b0d12ac01e63b068))
* refactoring of category/application loading using separate rest calls ([7319eb0](https://github.com/porturl/porturl-web/commit/7319eb0000c04db27a547569feccb90e0a9584fe))
* structure source ([f198c4a](https://github.com/porturl/porturl-web/commit/f198c4aa1564d6b83bb158b4c0c8a89ab5004af8))
* support localization ([a40d51b](https://github.com/porturl/porturl-web/commit/a40d51bb66e7cb144eb83cde170d2220e930f357))
* switch to openapi-generator-cli for generating types ([952d5ab](https://github.com/porturl/porturl-web/commit/952d5abcec81fc2ee9cc617fdc6cb6e3ce4079d9))
* use normal hyperlink to allow browser to display url on mouseover and middle click ([3eba248](https://github.com/porturl/porturl-web/commit/3eba248ef09da62d1ef2972e8c63dff91e8bec3f))
* use openapi.yaml like in android app, make layout more responsive ([a7cc8a0](https://github.com/porturl/porturl-web/commit/a7cc8a0ac20a1acfa825901a26b76d9b4d7d1ecd))


### Bug Fixes

* align layout more with android app by using buttons in searchfield, adding fabs, moving profile into the sidebar bottom ([49a5525](https://github.com/porturl/porturl-web/commit/49a55253886d1d07ef294f980cb606ccc700ea54))
* app sizing in list mode on small screens should span the whole category ([cde672e](https://github.com/porturl/porturl-web/commit/cde672e6197fbe4e405969e103eb3f7adcfb8c07))
* consistent spacing between categories ([cbb419a](https://github.com/porturl/porturl-web/commit/cbb419ac6d845c4163ede274a56c2fc1d65df9fd))
* container restart loop, allow running with readonly filesystem ([4b5444e](https://github.com/porturl/porturl-web/commit/4b5444e9f234fd443101f15bdaae009adbb639cb))
* **deps:** pin dependencies ([3e8bba3](https://github.com/porturl/porturl-web/commit/3e8bba392a9a8d979ec4504706fe7d0085404842))
* **deps:** pin dependencies ([0bf2536](https://github.com/porturl/porturl-web/commit/0bf2536b6a64d19d6fc4b027d68f39f98a17cda0))
* **deps:** update nginx docker tag to v1.31.10 ([#69](https://github.com/porturl/porturl-web/issues/69)) ([910b794](https://github.com/porturl/porturl-web/commit/910b794a293f712c2e9852dc2eeea9ba8ea79947))
* **deps:** update node.js to v26 ([#74](https://github.com/porturl/porturl-web/issues/74)) ([59f2aab](https://github.com/porturl/porturl-web/commit/59f2aab7fc1e743c10342dd06632f69f6f641476))
* disable telemetry ([cf8f756](https://github.com/porturl/porturl-web/commit/cf8f756df6258b4dece7a31a26d1e5aa9085ab19))
* improve custom sortorder/dragging ([6e0360c](https://github.com/porturl/porturl-web/commit/6e0360cae4529e4f0a4738f86f3396e8aee98aa2))
* lint errors ([af12caf](https://github.com/porturl/porturl-web/commit/af12cafb4360c520215ff30b263bedbf9fbcb2ff))
* lint errors ([5a6f6ec](https://github.com/porturl/porturl-web/commit/5a6f6ec36f02a3486891e778b54813d0994d2dbc))
* lint errors ([6922365](https://github.com/porturl/porturl-web/commit/6922365f213a4700ab2e3f32de62760cbff28839))
* lint errors ([41a35e4](https://github.com/porturl/porturl-web/commit/41a35e48b88c7cc3bbf294012ee62a4e0a821193))
* lint errors, mostly explicit typing ([3bc6d04](https://github.com/porturl/porturl-web/commit/3bc6d045bba3e14072d71751807ffad600f95f30))
* open fab only on click, not hover ([2111163](https://github.com/porturl/porturl-web/commit/2111163afd6f97a6d857d8b8f90d2ad8ebde44fe))
* **prod:** update dependency @openapitools/openapi-generator-cli to v2.44.1 ([#82](https://github.com/porturl/porturl-web/issues/82)) ([09941f2](https://github.com/porturl/porturl-web/commit/09941f20b132e7a17e3108cf9214d47c0b7acd93))
* **prod:** update dependency @tanstack/react-query to v5.108.10 ([#168](https://github.com/porturl/porturl-web/issues/168)) ([167b86f](https://github.com/porturl/porturl-web/commit/167b86f65fa34bdb2cba9e1e8bc3e4d203b1e145))
* **prod:** update dependency @tanstack/react-query to v5.108.8 ([#134](https://github.com/porturl/porturl-web/issues/134)) ([a78aa51](https://github.com/porturl/porturl-web/commit/a78aa51915c6d98087a5c6ea75a727a004364c10))
* **prod:** update dependency @tanstack/react-query to v5.108.9 ([#140](https://github.com/porturl/porturl-web/issues/140)) ([26e6ba3](https://github.com/porturl/porturl-web/commit/26e6ba307af977e5a6b27bd11d48f877d66d4e19))
* **prod:** update dependency @types/node to v26.6.12 ([#96](https://github.com/porturl/porturl-web/issues/96)) ([b67be66](https://github.com/porturl/porturl-web/commit/b67be66091b93824a6ea47c0c6eb487cd944b1df))
* **prod:** update dependency @types/react to v19.3.4 ([#114](https://github.com/porturl/porturl-web/issues/114)) ([08fdacb](https://github.com/porturl/porturl-web/commit/08fdacb0fc6ca7572e0afd9c633ef9ad8efb521b))
* **prod:** update dependency i18next to v27.2.12 ([#100](https://github.com/porturl/porturl-web/issues/100)) ([baea286](https://github.com/porturl/porturl-web/commit/baea2862da03408a0a7d38df0c87886db2f2a997))
* **prod:** update dependency i18next to v27.2.13 ([#118](https://github.com/porturl/porturl-web/issues/118)) ([fe37c47](https://github.com/porturl/porturl-web/commit/fe37c47d4041861adfef56ed98f934145089a474))
* **prod:** update dependency i18next to v27.2.15 ([#141](https://github.com/porturl/porturl-web/issues/141)) ([aa5b843](https://github.com/porturl/porturl-web/commit/aa5b84357a2a8b8e1d46938aa02f6581cd14019f))
* **prod:** update dependency i18next to v27.2.16 ([#148](https://github.com/porturl/porturl-web/issues/148)) ([6e8edc2](https://github.com/porturl/porturl-web/commit/6e8edc29e6482fcb871a46e48fd0f21a4ea2265c))
* **prod:** update dependency i18next to v27.2.17 ([#162](https://github.com/porturl/porturl-web/issues/162)) ([a69055b](https://github.com/porturl/porturl-web/commit/a69055bf3088501e266aa151a34f28c11ee2debf))
* **prod:** update dependency prettier to v3.10.3 ([#108](https://github.com/porturl/porturl-web/issues/108)) ([2406876](https://github.com/porturl/porturl-web/commit/2406876912907e721626d1a2c07762d4d8d210a3))
* **prod:** update dependency react-i18next to v18.0.4 ([#145](https://github.com/porturl/porturl-web/issues/145)) ([acac9d4](https://github.com/porturl/porturl-web/commit/acac9d430166bf97d88e5688fa9dc6e1758ed17c))
* **prod:** update dependency react-i18next to v18.0.5 ([#163](https://github.com/porturl/porturl-web/issues/163)) ([a6bd10e](https://github.com/porturl/porturl-web/commit/a6bd10e514a11ab7d8c069cc772a92c205216aba))
* **prod:** update dependency react-i18next to v18.0.6 ([#175](https://github.com/porturl/porturl-web/issues/175)) ([7935a20](https://github.com/porturl/porturl-web/commit/7935a209d30b949561b19a9e2d11d047b5616626))
* **prod:** update dependency react-router to v8.5.4 ([#86](https://github.com/porturl/porturl-web/issues/86)) ([5c54392](https://github.com/porturl/porturl-web/commit/5c54392ba4987f3b52db36de66206a17287cf3f5))
* **prod:** update dependency react-router to v8.5.5 ([#127](https://github.com/porturl/porturl-web/issues/127)) ([bf43fc9](https://github.com/porturl/porturl-web/commit/bf43fc9c0097530db955df4ceb235aa44365e86d))
* **prod:** update dependency vite to v8.4.3 ([#115](https://github.com/porturl/porturl-web/issues/115)) ([98719cb](https://github.com/porturl/porturl-web/commit/98719cb1cec72453d09f4f76d17f228ab110a680))
* **prod:** update dependency vite to v8.4.4 ([#121](https://github.com/porturl/porturl-web/issues/121)) ([a132ec5](https://github.com/porturl/porturl-web/commit/a132ec537f57455e75ac93684b0358feddaa301b))
* **prod:** update dependency vite to v8.4.5 ([#150](https://github.com/porturl/porturl-web/issues/150)) ([dd5f7c6](https://github.com/porturl/porturl-web/commit/dd5f7c6fb3272ed4cff0bc80359160aae3cd8037))
* **prod:** update dependency vite to v8.4.6 ([#157](https://github.com/porturl/porturl-web/issues/157)) ([d8a7f21](https://github.com/porturl/porturl-web/commit/d8a7f211fccc19d8faf29ba3b7ab06cceb779dec))
* **prod:** update nginx docker tag to v1.31.11 ([#92](https://github.com/porturl/porturl-web/issues/92)) ([744ed63](https://github.com/porturl/porturl-web/commit/744ed6363083cb7cc236a6a883eb2280819244a2))
* **prod:** update nginx:1.31.11-alpine docker digest to 25a0ee1 ([#107](https://github.com/porturl/porturl-web/issues/107)) ([e7ab0bb](https://github.com/porturl/porturl-web/commit/e7ab0bb20d6963dc7f433ee722004ea6a15960ed))
* **prod:** update node.js to 5f34ae8 ([#133](https://github.com/porturl/porturl-web/issues/133)) ([811d04d](https://github.com/porturl/porturl-web/commit/811d04d35903759a0f14c43fa0f7b489d78fcb85))
* **prod:** update node.js to 86e5f87 ([#85](https://github.com/porturl/porturl-web/issues/85)) ([c9523aa](https://github.com/porturl/porturl-web/commit/c9523aa42b9920887b085ea78e1cf27615101495))
* **prod:** update node.js to df75aad ([#126](https://github.com/porturl/porturl-web/issues/126)) ([bbb616d](https://github.com/porturl/porturl-web/commit/bbb616d173b22a46bb8ae2235db5957c4cd94bcc))
* remove spurious horizontal scrollbar and pack dashboard categories without gaps ([38eba97](https://github.com/porturl/porturl-web/commit/38eba97d5a42e27c03e1acf9f42580a83c5c6a55))
* resizing window to small phone size leads to not being able to click anything ([9710d45](https://github.com/porturl/porturl-web/commit/9710d45171d4ed49000a453f20e75f7af00835f0))
* sizing of app icons ([c4a6ba2](https://github.com/porturl/porturl-web/commit/c4a6ba20191a05c986046ac2599cd42c94cffdcc))
* small screen layout prevented clicks before ([8abf9ce](https://github.com/porturl/porturl-web/commit/8abf9ce1f04fe6e9f636e0018fef59c174ea6076))

## [0.2.13](https://github.com/porturl/porturl-web/compare/v0.2.12...v0.2.13) (2027-01-01)


### Bug Fixes

* **prod:** update dependency react-i18next to v18.0.6 ([#175](https://github.com/porturl/porturl-web/issues/175)) ([7935a20](https://github.com/porturl/porturl-web/commit/7935a209d30b949561b19a9e2d11d047b5616626))

## [0.2.12](https://github.com/porturl/porturl-web/compare/v0.2.11...v0.2.12) (2026-12-25)


### Bug Fixes

* **prod:** update dependency @tanstack/react-query to v5.108.10 ([#168](https://github.com/porturl/porturl-web/issues/168)) ([167b86f](https://github.com/porturl/porturl-web/commit/167b86f65fa34bdb2cba9e1e8bc3e4d203b1e145))

## [0.2.11](https://github.com/porturl/porturl-web/compare/v0.2.10...v0.2.11) (2026-12-25)


### Bug Fixes

* **prod:** update dependency i18next to v27.2.17 ([#162](https://github.com/porturl/porturl-web/issues/162)) ([a69055b](https://github.com/porturl/porturl-web/commit/a69055bf3088501e266aa151a34f28c11ee2debf))
* **prod:** update dependency react-i18next to v18.0.5 ([#163](https://github.com/porturl/porturl-web/issues/163)) ([a6bd10e](https://github.com/porturl/porturl-web/commit/a6bd10e514a11ab7d8c069cc772a92c205216aba))

## [0.2.10](https://github.com/porturl/porturl-web/compare/v0.2.9...v0.2.10) (2026-12-24)


### Bug Fixes

* **prod:** update dependency vite to v8.4.6 ([#157](https://github.com/porturl/porturl-web/issues/157)) ([d8a7f21](https://github.com/porturl/porturl-web/commit/d8a7f211fccc19d8faf29ba3b7ab06cceb779dec))

## [0.2.9](https://github.com/porturl/porturl-web/compare/v0.2.8...v0.2.9) (2026-12-21)


### Bug Fixes

* **prod:** update dependency i18next to v27.2.16 ([#148](https://github.com/porturl/porturl-web/issues/148)) ([6e8edc2](https://github.com/porturl/porturl-web/commit/6e8edc29e6482fcb871a46e48fd0f21a4ea2265c))
* **prod:** update dependency vite to v8.4.5 ([#150](https://github.com/porturl/porturl-web/issues/150)) ([dd5f7c6](https://github.com/porturl/porturl-web/commit/dd5f7c6fb3272ed4cff0bc80359160aae3cd8037))

## [0.2.8](https://github.com/porturl/porturl-web/compare/v0.2.7...v0.2.8) (2026-12-19)


### Bug Fixes

* **prod:** update dependency @tanstack/react-query to v5.108.9 ([#140](https://github.com/porturl/porturl-web/issues/140)) ([26e6ba3](https://github.com/porturl/porturl-web/commit/26e6ba307af977e5a6b27bd11d48f877d66d4e19))
* **prod:** update dependency i18next to v27.2.15 ([#141](https://github.com/porturl/porturl-web/issues/141)) ([aa5b843](https://github.com/porturl/porturl-web/commit/aa5b84357a2a8b8e1d46938aa02f6581cd14019f))
* **prod:** update dependency react-i18next to v18.0.4 ([#145](https://github.com/porturl/porturl-web/issues/145)) ([acac9d4](https://github.com/porturl/porturl-web/commit/acac9d430166bf97d88e5688fa9dc6e1758ed17c))

## [0.2.7](https://github.com/porturl/porturl-web/compare/v0.2.6...v0.2.7) (2026-12-18)


### Bug Fixes

* **prod:** update dependency @tanstack/react-query to v5.108.8 ([#134](https://github.com/porturl/porturl-web/issues/134)) ([a78aa51](https://github.com/porturl/porturl-web/commit/a78aa51915c6d98087a5c6ea75a727a004364c10))
* **prod:** update node.js to 5f34ae8 ([#133](https://github.com/porturl/porturl-web/issues/133)) ([811d04d](https://github.com/porturl/porturl-web/commit/811d04d35903759a0f14c43fa0f7b489d78fcb85))

## [0.2.6](https://github.com/porturl/porturl-web/compare/v0.2.5...v0.2.6) (2026-12-16)


### Bug Fixes

* **prod:** update dependency react-router to v8.5.5 ([#127](https://github.com/porturl/porturl-web/issues/127)) ([bf43fc9](https://github.com/porturl/porturl-web/commit/bf43fc9c0097530db955df4ceb235aa44365e86d))
* **prod:** update dependency vite to v8.4.4 ([#121](https://github.com/porturl/porturl-web/issues/121)) ([a132ec5](https://github.com/porturl/porturl-web/commit/a132ec537f57455e75ac93684b0358feddaa301b))
* **prod:** update node.js to df75aad ([#126](https://github.com/porturl/porturl-web/issues/126)) ([bbb616d](https://github.com/porturl/porturl-web/commit/bbb616d173b22a46bb8ae2235db5957c4cd94bcc))

## [0.2.5](https://github.com/porturl/porturl-web/compare/v0.2.4...v0.2.5) (2026-12-15)


### Bug Fixes

* **prod:** update dependency @types/react to v19.3.4 ([#114](https://github.com/porturl/porturl-web/issues/114)) ([08fdacb](https://github.com/porturl/porturl-web/commit/08fdacb0fc6ca7572e0afd9c633ef9ad8efb521b))
* **prod:** update dependency i18next to v27.2.13 ([#118](https://github.com/porturl/porturl-web/issues/118)) ([fe37c47](https://github.com/porturl/porturl-web/commit/fe37c47d4041861adfef56ed98f934145089a474))
* **prod:** update dependency vite to v8.4.3 ([#115](https://github.com/porturl/porturl-web/issues/115)) ([98719cb](https://github.com/porturl/porturl-web/commit/98719cb1cec72453d09f4f76d17f228ab110a680))

## [0.2.4](https://github.com/porturl/porturl-web/compare/v0.2.3...v0.2.4) (2026-12-14)


### Bug Fixes

* **prod:** update dependency i18next to v27.2.12 ([#100](https://github.com/porturl/porturl-web/issues/100)) ([baea286](https://github.com/porturl/porturl-web/commit/baea2862da03408a0a7d38df0c87886db2f2a997))
* **prod:** update dependency prettier to v3.10.3 ([#108](https://github.com/porturl/porturl-web/issues/108)) ([2406876](https://github.com/porturl/porturl-web/commit/2406876912907e721626d1a2c07762d4d8d210a3))
* **prod:** update nginx:1.31.11-alpine docker digest to 25a0ee1 ([#107](https://github.com/porturl/porturl-web/issues/107)) ([e7ab0bb](https://github.com/porturl/porturl-web/commit/e7ab0bb20d6963dc7f433ee722004ea6a15960ed))

## [0.2.3](https://github.com/porturl/porturl-web/compare/v0.2.2...v0.2.3) (2026-12-10)


### Bug Fixes

* **prod:** update dependency @types/node to v26.6.12 ([#96](https://github.com/porturl/porturl-web/issues/96)) ([b67be66](https://github.com/porturl/porturl-web/commit/b67be66091b93824a6ea47c0c6eb487cd944b1df))

## [0.2.2](https://github.com/porturl/porturl-web/compare/v0.2.1...v0.2.2) (2026-12-10)


### Bug Fixes

* **prod:** update nginx docker tag to v1.31.11 ([#92](https://github.com/porturl/porturl-web/issues/92)) ([744ed63](https://github.com/porturl/porturl-web/commit/744ed6363083cb7cc236a6a883eb2280819244a2))
* **prod:** update node.js to 86e5f87 ([#85](https://github.com/porturl/porturl-web/issues/85)) ([c9523aa](https://github.com/porturl/porturl-web/commit/c9523aa42b9920887b085ea78e1cf27615101495))

## [0.2.1](https://github.com/porturl/porturl-web/compare/v0.2.0...v0.2.1) (2026-12-09)


### Bug Fixes

* **prod:** update dependency @openapitools/openapi-generator-cli to v2.44.1 ([#82](https://github.com/porturl/porturl-web/issues/82)) ([09941f2](https://github.com/porturl/porturl-web/commit/09941f20b132e7a17e3108cf9214d47c0b7acd93))
* **prod:** update dependency react-router to v8.5.4 ([#86](https://github.com/porturl/porturl-web/issues/86)) ([5c54392](https://github.com/porturl/porturl-web/commit/5c54392ba4987f3b52db36de66206a17287cf3f5))

## [0.2.0](https://github.com/porturl/porturl-web/compare/v0.1.0...v0.2.0) (2026-12-08)


### Features

* allow external configuration using env.js, add github workflows (release-please, build + release pipeline, add docker build ([9e18436](https://github.com/porturl/porturl-web/commit/9e18436ba522b1103d9a84c1621c0884b148f570))
* automatically redirect to keycloak without session ([696b981](https://github.com/porturl/porturl-web/commit/696b98121ee3b90c0ded8cea3451a3068110f04f))
* icon fetching from slfh.st or the favicon of the app itself ([5a668d0](https://github.com/porturl/porturl-web/commit/5a668d06ab214a883f6d2b278600a7975962f19c))
* improve responsive layout, fix deprecated mui grid properties ([b4cacf2](https://github.com/porturl/porturl-web/commit/b4cacf21eb3ffa17d66d5c2347a71a0032e9160d))
* improve theming ([629d92e](https://github.com/porturl/porturl-web/commit/629d92e8889e9cf895157c3ad3e20ed6e941fc6c))
* list/grid mode ([966541f](https://github.com/porturl/porturl-web/commit/966541f090ea6c0e7d416221b0d12ac01e63b068))
* refactoring of category/application loading using separate rest calls ([7319eb0](https://github.com/porturl/porturl-web/commit/7319eb0000c04db27a547569feccb90e0a9584fe))
* structure source ([f198c4a](https://github.com/porturl/porturl-web/commit/f198c4aa1564d6b83bb158b4c0c8a89ab5004af8))
* support localization ([a40d51b](https://github.com/porturl/porturl-web/commit/a40d51bb66e7cb144eb83cde170d2220e930f357))
* switch to openapi-generator-cli for generating types ([952d5ab](https://github.com/porturl/porturl-web/commit/952d5abcec81fc2ee9cc617fdc6cb6e3ce4079d9))
* use normal hyperlink to allow browser to display url on mouseover and middle click ([3eba248](https://github.com/porturl/porturl-web/commit/3eba248ef09da62d1ef2972e8c63dff91e8bec3f))
* use openapi.yaml like in android app, make layout more responsive ([a7cc8a0](https://github.com/porturl/porturl-web/commit/a7cc8a0ac20a1acfa825901a26b76d9b4d7d1ecd))


### Bug Fixes

* align layout more with android app by using buttons in searchfield, adding fabs, moving profile into the sidebar bottom ([49a5525](https://github.com/porturl/porturl-web/commit/49a55253886d1d07ef294f980cb606ccc700ea54))
* app sizing in list mode on small screens should span the whole category ([cde672e](https://github.com/porturl/porturl-web/commit/cde672e6197fbe4e405969e103eb3f7adcfb8c07))
* consistent spacing between categories ([cbb419a](https://github.com/porturl/porturl-web/commit/cbb419ac6d845c4163ede274a56c2fc1d65df9fd))
* container restart loop, allow running with readonly filesystem ([4b5444e](https://github.com/porturl/porturl-web/commit/4b5444e9f234fd443101f15bdaae009adbb639cb))
* **deps:** pin dependencies ([3e8bba3](https://github.com/porturl/porturl-web/commit/3e8bba392a9a8d979ec4504706fe7d0085404842))
* **deps:** pin dependencies ([0bf2536](https://github.com/porturl/porturl-web/commit/0bf2536b6a64d19d6fc4b027d68f39f98a17cda0))
* **deps:** update nginx docker tag to v1.31.10 ([#69](https://github.com/porturl/porturl-web/issues/69)) ([910b794](https://github.com/porturl/porturl-web/commit/910b794a293f712c2e9852dc2eeea9ba8ea79947))
* **deps:** update node.js to v26 ([#74](https://github.com/porturl/porturl-web/issues/74)) ([59f2aab](https://github.com/porturl/porturl-web/commit/59f2aab7fc1e743c10342dd06632f69f6f641476))
* disable telemetry ([cf8f756](https://github.com/porturl/porturl-web/commit/cf8f756df6258b4dece7a31a26d1e5aa9085ab19))
* improve custom sortorder/dragging ([6e0360c](https://github.com/porturl/porturl-web/commit/6e0360cae4529e4f0a4738f86f3396e8aee98aa2))
* lint errors ([af12caf](https://github.com/porturl/porturl-web/commit/af12cafb4360c520215ff30b263bedbf9fbcb2ff))
* lint errors ([5a6f6ec](https://github.com/porturl/porturl-web/commit/5a6f6ec36f02a3486891e778b54813d0994d2dbc))
* lint errors ([6922365](https://github.com/porturl/porturl-web/commit/6922365f213a4700ab2e3f32de62760cbff28839))
* lint errors ([41a35e4](https://github.com/porturl/porturl-web/commit/41a35e48b88c7cc3bbf294012ee62a4e0a821193))
* lint errors, mostly explicit typing ([3bc6d04](https://github.com/porturl/porturl-web/commit/3bc6d045bba3e14072d71751807ffad600f95f30))
* open fab only on click, not hover ([2111163](https://github.com/porturl/porturl-web/commit/2111163afd6f97a6d857d8b8f90d2ad8ebde44fe))
* remove spurious horizontal scrollbar and pack dashboard categories without gaps ([38eba97](https://github.com/porturl/porturl-web/commit/38eba97d5a42e27c03e1acf9f42580a83c5c6a55))
* resizing window to small phone size leads to not being able to click anything ([9710d45](https://github.com/porturl/porturl-web/commit/9710d45171d4ed49000a453f20e75f7af00835f0))
* sizing of app icons ([c4a6ba2](https://github.com/porturl/porturl-web/commit/c4a6ba20191a05c986046ac2599cd42c94cffdcc))
* small screen layout prevented clicks before ([8abf9ce](https://github.com/porturl/porturl-web/commit/8abf9ce1f04fe6e9f636e0018fef59c174ea6076))
