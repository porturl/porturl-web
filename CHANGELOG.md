# Changelog

## [0.5.0](https://github.com/porturl/porturl-web/compare/v0.4.0...v0.5.0) (2026-12-25)


### Features

* add admin user editing, profile pictures, and first/last name display ([9e1c7ba](https://github.com/porturl/porturl-web/commit/9e1c7ba70376349e83d1a98735ddf17c335947a6))
* add branded top bar, dynamic favicon, and admin branding settings ([e01a54e](https://github.com/porturl/porturl-web/commit/e01a54e4e28748eac85b4c88f7e21d9382f21f35))
* align user management with Android app ([1937a91](https://github.com/porturl/porturl-web/commit/1937a9196a4834a9c29d61889f0191e2c4e32157))
* allow external configuration using env.js, add github workflows (release-please, build + release pipeline, add docker build ([9e18436](https://github.com/porturl/porturl-web/commit/9e18436ba522b1103d9a84c1621c0884b148f570))
* automatically redirect to keycloak without session ([696b981](https://github.com/porturl/porturl-web/commit/696b98121ee3b90c0ded8cea3451a3068110f04f))
* dynamically scale dashboard columns to available screen width ([aeb5769](https://github.com/porturl/porturl-web/commit/aeb5769126ddc66164210a2cea1291512e36e2c6))
* icon fetching from slfh.st or the favicon of the app itself ([5a668d0](https://github.com/porturl/porturl-web/commit/5a668d06ab214a883f6d2b278600a7975962f19c))
* improve responsive layout, fix deprecated mui grid properties ([b4cacf2](https://github.com/porturl/porturl-web/commit/b4cacf21eb3ffa17d66d5c2347a71a0032e9160d))
* improve theming ([629d92e](https://github.com/porturl/porturl-web/commit/629d92e8889e9cf895157c3ad3e20ed6e941fc6c))
* list/grid mode ([966541f](https://github.com/porturl/porturl-web/commit/966541f090ea6c0e7d416221b0d12ac01e63b068))
* refactoring of category/application loading using separate rest calls ([7319eb0](https://github.com/porturl/porturl-web/commit/7319eb0000c04db27a547569feccb90e0a9584fe))
* require user email and add resend password email button ([5614f36](https://github.com/porturl/porturl-web/commit/5614f36cad502813db2a9987449629480bbe34ce))
* require user email and add resend password email button ([bcc1276](https://github.com/porturl/porturl-web/commit/bcc12762b85447757e4d712b9dcb6fa36f969932))
* structure source ([f198c4a](https://github.com/porturl/porturl-web/commit/f198c4aa1564d6b83bb158b4c0c8a89ab5004af8))
* support localization ([a40d51b](https://github.com/porturl/porturl-web/commit/a40d51bb66e7cb144eb83cde170d2220e930f357))
* switch to openapi-generator-cli for generating types ([952d5ab](https://github.com/porturl/porturl-web/commit/952d5abcec81fc2ee9cc617fdc6cb6e3ce4079d9))
* use normal hyperlink to allow browser to display url on mouseover and middle click ([3eba248](https://github.com/porturl/porturl-web/commit/3eba248ef09da62d1ef2972e8c63dff91e8bec3f))
* use openapi.yaml like in android app, make layout more responsive ([a7cc8a0](https://github.com/porturl/porturl-web/commit/a7cc8a0ac20a1acfa825901a26b76d9b4d7d1ecd))


### Bug Fixes

* address CodeRabbit review findings on password email notifications ([59b5fe7](https://github.com/porturl/porturl-web/commit/59b5fe7461672adbf60e89edaa78cbe194e8134f))
* align layout more with android app by using buttons in searchfield, adding fabs, moving profile into the sidebar bottom ([49a5525](https://github.com/porturl/porturl-web/commit/49a55253886d1d07ef294f980cb606ccc700ea54))
* app sizing in list mode on small screens should span the whole category ([cde672e](https://github.com/porturl/porturl-web/commit/cde672e6197fbe4e405969e103eb3f7adcfb8c07))
* consistent spacing between categories ([cbb419a](https://github.com/porturl/porturl-web/commit/cbb419ac6d845c4163ede274a56c2fc1d65df9fd))
* container restart loop, allow running with readonly filesystem ([4b5444e](https://github.com/porturl/porturl-web/commit/4b5444e9f234fd443101f15bdaae009adbb639cb))
* deduplicate email field, support quoted local parts, and capture target email ([31ce969](https://github.com/porturl/porturl-web/commit/31ce969a9132950e1863b90c75a3bb92ab8f1602))
* **deps:** pin dependencies ([3e8bba3](https://github.com/porturl/porturl-web/commit/3e8bba392a9a8d979ec4504706fe7d0085404842))
* **deps:** pin dependencies ([0bf2536](https://github.com/porturl/porturl-web/commit/0bf2536b6a64d19d6fc4b027d68f39f98a17cda0))
* **deps:** update nginx docker tag to v1.31.10 ([#69](https://github.com/porturl/porturl-web/issues/69)) ([910b794](https://github.com/porturl/porturl-web/commit/910b794a293f712c2e9852dc2eeea9ba8ea79947))
* **deps:** update nginx docker tag to v1.31.11 ([#91](https://github.com/porturl/porturl-web/issues/91)) ([86a30b4](https://github.com/porturl/porturl-web/commit/86a30b4967373b6632fcb34c4be023ae004e53e4))
* **deps:** update nginx:1.31.11-alpine docker digest to 25a0ee1 ([#105](https://github.com/porturl/porturl-web/issues/105)) ([494782c](https://github.com/porturl/porturl-web/commit/494782c597dca665a41e6de9693ba54bc8c95fad))
* **deps:** update node.js to 5f34ae8 ([#130](https://github.com/porturl/porturl-web/issues/130)) ([c22a7b9](https://github.com/porturl/porturl-web/commit/c22a7b9e13dc97272de130643797c4e955d196da))
* **deps:** update node.js to 86e5f87 ([#83](https://github.com/porturl/porturl-web/issues/83)) ([4d5157f](https://github.com/porturl/porturl-web/commit/4d5157fe0676ff4561f6f046375042c908b6d8a2))
* **deps:** update node.js to df75aad ([#123](https://github.com/porturl/porturl-web/issues/123)) ([a6d1568](https://github.com/porturl/porturl-web/commit/a6d15687e7e1458a092305b6e3670db45a7c52c9))
* **deps:** update node.js to v26 ([#74](https://github.com/porturl/porturl-web/issues/74)) ([59f2aab](https://github.com/porturl/porturl-web/commit/59f2aab7fc1e743c10342dd06632f69f6f641476))
* disable telemetry ([cf8f756](https://github.com/porturl/porturl-web/commit/cf8f756df6258b4dece7a31a26d1e5aa9085ab19))
* improve custom sortorder/dragging ([6e0360c](https://github.com/porturl/porturl-web/commit/6e0360cae4529e4f0a4738f86f3396e8aee98aa2))
* lint errors ([af12caf](https://github.com/porturl/porturl-web/commit/af12cafb4360c520215ff30b263bedbf9fbcb2ff))
* lint errors ([5a6f6ec](https://github.com/porturl/porturl-web/commit/5a6f6ec36f02a3486891e778b54813d0994d2dbc))
* lint errors ([6922365](https://github.com/porturl/porturl-web/commit/6922365f213a4700ab2e3f32de62760cbff28839))
* lint errors ([41a35e4](https://github.com/porturl/porturl-web/commit/41a35e48b88c7cc3bbf294012ee62a4e0a821193))
* lint errors, mostly explicit typing ([3bc6d04](https://github.com/porturl/porturl-web/commit/3bc6d045bba3e14072d71751807ffad600f95f30))
* measure email limits in UTF-8 bytes and reject Unicode whitespace and empty labels ([dda7ea1](https://github.com/porturl/porturl-web/commit/dda7ea1517a9bb7ac0aadd2d2dd69dff285f578d))
* open fab only on click, not hover ([2111163](https://github.com/porturl/porturl-web/commit/2111163afd6f97a6d857d8b8f90d2ad8ebde44fe))
* remove spurious horizontal scrollbar and pack dashboard categories without gaps ([38eba97](https://github.com/porturl/porturl-web/commit/38eba97d5a42e27c03e1acf9f42580a83c5c6a55))
* require safe integer for UserDetail route ID ([3b0d1d0](https://github.com/porturl/porturl-web/commit/3b0d1d032aaf1296854b54edaa1473ad5bdecc3a))
* resizing window to small phone size leads to not being able to click anything ([9710d45](https://github.com/porturl/porturl-web/commit/9710d45171d4ed49000a453f20e75f7af00835f0))
* sizing of app icons ([c4a6ba2](https://github.com/porturl/porturl-web/commit/c4a6ba20191a05c986046ac2599cd42c94cffdcc))
* small screen layout prevented clicks before ([8abf9ce](https://github.com/porturl/porturl-web/commit/8abf9ce1f04fe6e9f636e0018fef59c174ea6076))

## [0.4.0](https://github.com/porturl/porturl-web/compare/v0.3.0...v0.4.0) (2026-12-25)


### Features

* require user email and add resend password email button ([5614f36](https://github.com/porturl/porturl-web/commit/5614f36cad502813db2a9987449629480bbe34ce))
* require user email and add resend password email button ([bcc1276](https://github.com/porturl/porturl-web/commit/bcc12762b85447757e4d712b9dcb6fa36f969932))


### Bug Fixes

* address CodeRabbit review findings on password email notifications ([59b5fe7](https://github.com/porturl/porturl-web/commit/59b5fe7461672adbf60e89edaa78cbe194e8134f))
* deduplicate email field, support quoted local parts, and capture target email ([31ce969](https://github.com/porturl/porturl-web/commit/31ce969a9132950e1863b90c75a3bb92ab8f1602))
* **deps:** update nginx:1.31.11-alpine docker digest to 25a0ee1 ([#105](https://github.com/porturl/porturl-web/issues/105)) ([494782c](https://github.com/porturl/porturl-web/commit/494782c597dca665a41e6de9693ba54bc8c95fad))
* **deps:** update node.js to 5f34ae8 ([#130](https://github.com/porturl/porturl-web/issues/130)) ([c22a7b9](https://github.com/porturl/porturl-web/commit/c22a7b9e13dc97272de130643797c4e955d196da))
* **deps:** update node.js to df75aad ([#123](https://github.com/porturl/porturl-web/issues/123)) ([a6d1568](https://github.com/porturl/porturl-web/commit/a6d15687e7e1458a092305b6e3670db45a7c52c9))
* measure email limits in UTF-8 bytes and reject Unicode whitespace and empty labels ([dda7ea1](https://github.com/porturl/porturl-web/commit/dda7ea1517a9bb7ac0aadd2d2dd69dff285f578d))
* require safe integer for UserDetail route ID ([3b0d1d0](https://github.com/porturl/porturl-web/commit/3b0d1d032aaf1296854b54edaa1473ad5bdecc3a))

## [0.3.0](https://github.com/porturl/porturl-web/compare/v0.2.0...v0.3.0) (2026-12-11)


### Features

* add admin user editing, profile pictures, and first/last name display ([9e1c7ba](https://github.com/porturl/porturl-web/commit/9e1c7ba70376349e83d1a98735ddf17c335947a6))
* add branded top bar, dynamic favicon, and admin branding settings ([e01a54e](https://github.com/porturl/porturl-web/commit/e01a54e4e28748eac85b4c88f7e21d9382f21f35))
* align user management with Android app ([1937a91](https://github.com/porturl/porturl-web/commit/1937a9196a4834a9c29d61889f0191e2c4e32157))
* dynamically scale dashboard columns to available screen width ([aeb5769](https://github.com/porturl/porturl-web/commit/aeb5769126ddc66164210a2cea1291512e36e2c6))


### Bug Fixes

* **deps:** update nginx docker tag to v1.31.11 ([#91](https://github.com/porturl/porturl-web/issues/91)) ([86a30b4](https://github.com/porturl/porturl-web/commit/86a30b4967373b6632fcb34c4be023ae004e53e4))
* **deps:** update node.js to 86e5f87 ([#83](https://github.com/porturl/porturl-web/issues/83)) ([4d5157f](https://github.com/porturl/porturl-web/commit/4d5157fe0676ff4561f6f046375042c908b6d8a2))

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
