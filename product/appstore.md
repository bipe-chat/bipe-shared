# Bipe store listing

The source of truth for the App Store and Google Play text, the screenshot panels, the App Privacy answers and the age rating (bipe-chat/bipe#453). App Review details (contact, demo account, review notes) for TestFlight external testing are filled by bipe-app `node tools/asc.mjs external`, which copies them from another App Store Connect record in `BETA_SOURCES` (read only there). Tools read this file: `tools/lib/appstore.mjs` parses it, `node tools/check-appstore.mjs` checks it, and the upload tools (bipe-chat/bipe#456, bipe-chat/bipe#457) send it. Do not copy this text into another file.

Rules for the text:

- Frame and claims: [Positioning: security means identity](https://docs-bipe.starlings.work/doc/strategy/positioning-security-means-identity) (ADR 0047). Voice: `bipe/docs/design/linguagem.md` (store text is Bipe voice: "para", never "pra").
- Order (MZ, 2 November 2026): knowing who is talking first, the @ second, the scam warning third, data in Brazil fourth (with no ads in its sub), the company account fifth. Data in Brazil is the one panel title it gets, on the Brazil map; it stays out of section headings and the subtitle (bipe-chat/bipe#314, the Positioning document in Starlings). MZ, 2 November 2026: a "no ads" title over the map did not say what the map means. Since ADR 0312 (7 December 2026) data in Brazil is proof and never a title: the map panel says that nobody sells your data, and its sub names the servers in Brazil. The subtitle follows the site headline (MZ, 9 December 2026: "O chat que mostra quem é quem").
- Claim only features whose status in `parity.json` is `built`, `testing` or `policy` on that platform. Planned features stay out.
- Every field passes the humanizer skill. No em or en dashes.

Format:

- `## Platform: <iOS|Android> (<bundle id>)`. The production ID is `chat.bipe.app` on both platforms (ADR 0178). "Bipe Next" (`chat.bipe.app.next`) is only the ID set for local and Android tester builds.
- `### <field>` before the first locale is a field for every locale. `### pt-BR` and `### en-US` start a locale. `#### <field>` is a field of that locale.
- Android `full_description` is required in each locale. It starts from the iOS `description` and keeps only what the Android app does (bipe-chat/bipe#457). The Play text adds the locale's paragraph of `## Accessibility`.
- `## Accessibility`: the App Store Accessibility Nutrition Labels and the Play accessibility paragraph, generated from `product/accessibility.json` by `node tools/check-appstore.mjs --write` (bipe-chat/bipe#503). Do not edit it by hand.
- `## Screenshots`: one table per locale, panels in store order. `feature` is a feature id in `product.json`, or `-` for a panel with no capture: the image builder draws the Brazil network there. `title` says what the feature does for the person, not its name (MZ, 2 November 2026), short enough for 2 lines at store size. `sub` is one sentence of at most 2 lines. No highlight markup (bipe-chat/bipe#463).

Limits: name and subtitle 30, promotional text 170, description 4000, keywords 100 (comma separated, no space after a comma), Play title 30, Play short description 80, Play full description 4000.

## Platform: iOS (chat.bipe.app)

### support_url

https://bipe.chat/ajuda/

### marketing_url

https://bipe.chat/

### privacy_url

https://bipe.chat/privacidade/

### copyright

2026 Envisioning

### primary_category

SOCIAL_NETWORKING

### secondary_category

UTILITIES

### pt-BR

#### name

Bipe Chat

#### subtitle

O chat que mostra quem é quem

#### promotional_text

Quem você não conhece chega como pedido. As pessoas te acham pelo @, sem ver seu número. Não tem anúncio, e sua empresa atende clientes no mesmo app.

#### description

O Bipe é um app de mensagens gratuito, feito para você saber com quem está falando.

AVISO DE GOLPE

Se uma mensagem tem sinais de golpe, como Pix com pressa, troca de número, boleto ou print de comprovante, aparece um aviso embaixo dela. O aviso diz o que fazer: ligar para a pessoa no número que você já tem, ou conferir no app do banco se o dinheiro caiu.

A checagem roda no seu celular. A mensagem não sai dali para ser conferida. A checagem pode deixar golpes passar ou avisar numa conversa legítima, então sem aviso não quer dizer que é seguro.

QUEM VOCÊ NÃO CONHECE CHEGA COMO PEDIDO

Quem não está nos seus contatos chega como pedido de conversa, separado das suas conversas. Você vê o pedido e decide se aceita. A regra vale no servidor do Bipe, não só no app.

CONFIRA UM PIX ANTES DE PAGAR

Recebeu uma chave Pix, um código copia e cola ou um print de QR code em outro app? Compartilhe com o Bipe e veja o nome, o valor e a chave que estão no código. O Bipe avisa se o código foi alterado. Não precisa de conta.

SEM ANÚNCIO

Nenhum anúncio em nenhuma tela. O Bipe não monta perfil seu para vender anúncio. Você nunca paga para usar o Bipe.

SEU @, NÃO SEU NÚMERO

Escolha um nome de usuário e passe só o @. O link bipe.chat/@você e o QR code abrem a conversa direto, sem mostrar seu número. Não tem lista nem busca: só te acha quem sabe o seu @.

PARA SUA EMPRESA

Tenha a conta de trabalho no mesmo celular e troque entre ela e a sua na aba Você. O cliente marca horário pela agenda, vê os preços no catálogo, faz pedidos e pede orçamento na conversa. Um QR code na porta coloca o cliente na fila virtual, e o Bipe avisa quando chega a vez. Com o selo de CNPJ, o cliente vê o nome que está na Receita. A agenda é gratuita.

E MAIS

• Conversas protegidas de ponta a ponta. Só quem está na conversa lê as mensagens. O Bipe não lê.
• Sem código por SMS. Quem pega seu chip não pega sua conta.
• Grupos que só tocam quando é com você, e enquetes para decidir junto.
• Stickers, inclusive feitos de uma foto.
• Chamadas de voz e vídeo protegidas de ponta a ponta, por servidores no Brasil.
• Servidores no Brasil, de empresas brasileiras. Vale a lei brasileira, com a LGPD.

Por enquanto, o Bipe abre por convite. Peça um código de convite a alguém que já usa o Bipe.

O Bipe é um experimento da Envisioning. O código é aberto e está no GitHub, para qualquer pessoa conferir.

As fotos de exemplo das capturas de tela são feitas com IA. As pessoas são fictícias.

#### keywords

golpe,falso parente,falso familiar,mensagens,conversa,pix,privacidade,família,grupos,stickers,brasil

### en-US

#### name

Bipe Chat

#### subtitle

The chat that shows who's who

#### promotional_text

People you don't know arrive as a request. People find you by your @, without seeing your number. There are no ads, and your business serves customers in the same app.

#### description

Bipe is a free messaging app, made so you know who you are talking to.

SCAM WARNINGS

If a message has scam signals, such as a rushed Pix, a new number, a boleto or a receipt screenshot, a warning appears under it. The warning says what to do: call the person on the number you already have, or check in your bank app that the money arrived.

The check runs on your phone. The message never leaves it to be checked. Checks can miss scams or warn about a legitimate chat, so no warning does not mean it is safe.

PEOPLE YOU DON'T KNOW ARRIVE AS A REQUEST

People who aren't in your contacts arrive as a message request, apart from your chats. You see the request and decide whether to accept it. The rule holds on the Bipe server, not only in the app.

CHECK A PIX BEFORE YOU PAY

Got a Pix key, a copy-and-paste code or a QR code screenshot in another app? Share it to Bipe and see the name, the amount and the key in the code. Bipe warns you if the code was changed. You don't need an account.

NO ADS

No ads on any screen. Bipe builds no profile of you to sell ads. You never pay to use Bipe.

YOUR @, NOT YOUR NUMBER

Pick a username and share only your @. The link bipe.chat/@you and your QR code open a chat directly, without showing your number. There is no list and no search: only people who know your @ can find you.

FOR YOUR BUSINESS

Keep your business account on the same phone and switch between it and yours on the You tab. Customers book through the agenda, see prices in the catalog, place orders and ask for quotes in the chat. A QR code at the door puts customers in the virtual queue, and Bipe tells them when it's their turn. With the CNPJ seal, customers see the name on the federal register. The agenda is free.

AND MORE

• Chats encrypted end to end. Only the people in the chat can read the messages. Bipe can't.
• No SMS codes. Whoever takes your SIM does not get your account.
• Groups that only ring when it's about you, and polls to decide together.
• Stickers, including ones made from a photo.
• Voice and video calls, end-to-end encrypted, through servers in Brazil.
• Servers in Brazil, run by Brazilian companies. Brazilian law applies, including the LGPD.

For now, Bipe opens by invite. Ask someone who uses it for an invite.

Bipe is an experiment by Envisioning. The code is open source and on GitHub, so anyone can check it.

The sample photos in the screenshots are made with AI. The people are fictional.

#### keywords

scam,fraud,messenger,messages,pix,privacy,family,groups,stickers,polls,brazil,chat

## Platform: Android (chat.bipe.app)

### pt-BR

#### title

Bipe Chat

#### short_description

O chat que mostra quem é quem. Aviso de golpe e seu @ sem mostrar o número.

#### full_description

O Bipe é um app de mensagens gratuito, feito para você saber com quem está falando.

AVISO DE GOLPE

Se uma mensagem tem sinais de golpe, como Pix com pressa, troca de número, boleto ou print de comprovante, aparece um aviso embaixo dela. O aviso diz o que fazer: ligar para a pessoa no número que você já tem, ou conferir no app do banco se o dinheiro caiu.

A checagem roda no seu celular. A mensagem não sai dali para ser conferida. A checagem pode deixar golpes passar ou avisar numa conversa legítima, então sem aviso não quer dizer que é seguro.

QUEM VOCÊ NÃO CONHECE CHEGA COMO PEDIDO

Quem não está nos seus contatos chega como pedido de conversa, separado das suas conversas. Você vê o pedido e decide se aceita. A regra vale no servidor do Bipe, não só no app.

CONFIRA UM PIX ANTES DE PAGAR

Recebeu uma chave Pix, um código copia e cola ou um print de QR code em outro app? Compartilhe com o Bipe e veja o nome, o valor e a chave que estão no código. O Bipe avisa se o código foi alterado. Não precisa de conta.

SEM ANÚNCIO

Nenhum anúncio em nenhuma tela. O Bipe não monta perfil seu para vender anúncio. Você nunca paga para usar o Bipe.

SEU @, NÃO SEU NÚMERO

Escolha um nome de usuário e passe só o @. O link bipe.chat/@você e o QR code abrem a conversa direto, sem mostrar seu número. Não tem lista nem busca: só te acha quem sabe o seu @.

PARA SUA EMPRESA

Tenha a conta de trabalho no mesmo celular e troque entre ela e a sua na aba Você. O cliente marca horário pela agenda, vê os preços no catálogo, faz pedidos e pede orçamento na conversa. Um QR code na porta coloca o cliente na fila virtual, e o Bipe avisa quando chega a vez. Com o selo de CNPJ, o cliente vê o nome que está na Receita. A agenda é gratuita.

E MAIS

• Conversas protegidas de ponta a ponta. Só quem está na conversa lê as mensagens. O Bipe não lê.
• Sem código por SMS. Quem pega seu chip não pega sua conta.
• Grupos que só tocam quando é com você, e enquetes para decidir junto.
• Stickers, inclusive feitos de uma foto.
• Servidores no Brasil, de empresas brasileiras. Vale a lei brasileira, com a LGPD.

Por enquanto, o Bipe abre por convite. Peça um código de convite a alguém que já usa o Bipe.

O Bipe é um experimento da Envisioning. O código é aberto e está no GitHub, para qualquer pessoa conferir.

As fotos de exemplo das capturas de tela são feitas com IA. As pessoas são fictícias.

### en-US

#### title

Bipe Chat

#### short_description

The chat that shows who's who. Scam warnings, and your @ without your number.

#### full_description

Bipe is a free messaging app, made so you know who you are talking to.

SCAM WARNINGS

If a message has scam signals, such as a rushed Pix, a new number, a boleto or a receipt screenshot, a warning appears under it. The warning says what to do: call the person on the number you already have, or check in your bank app that the money arrived.

The check runs on your phone. The message never leaves it to be checked. Checks can miss scams or warn about a legitimate chat, so no warning does not mean it is safe.

PEOPLE YOU DON'T KNOW ARRIVE AS A REQUEST

People who aren't in your contacts arrive as a message request, apart from your chats. You see the request and decide whether to accept it. The rule holds on the Bipe server, not only in the app.

CHECK A PIX BEFORE YOU PAY

Got a Pix key, a copy-and-paste code or a QR code screenshot in another app? Share it to Bipe and see the name, the amount and the key in the code. Bipe warns you if the code was changed. You don't need an account.

NO ADS

No ads on any screen. Bipe builds no profile of you to sell ads. You never pay to use Bipe.

YOUR @, NOT YOUR NUMBER

Pick a username and share only your @. The link bipe.chat/@you and your QR code open a chat directly, without showing your number. There is no list and no search: only people who know your @ can find you.

FOR YOUR BUSINESS

Keep your business account on the same phone and switch between it and yours on the You tab. Customers book through the agenda, see prices in the catalog, place orders and ask for quotes in the chat. A QR code at the door puts customers in the virtual queue, and Bipe tells them when it's their turn. With the CNPJ seal, customers see the name on the federal register. The agenda is free.

AND MORE

• Chats encrypted end to end. Only the people in the chat can read the messages. Bipe can't.
• No SMS codes. Whoever takes your SIM does not get your account.
• Groups that only ring when it's about you, and polls to decide together.
• Stickers, including ones made from a photo.
• Servers in Brazil, run by Brazilian companies. Brazilian law applies, including the LGPD.

For now, Bipe opens by invite. Ask someone who uses it for an invite.

Bipe is an experiment by Envisioning. The code is open source and on GitHub, so anyone can check it.

The sample photos in the screenshots are made with AI. The people are fictional.
## Accessibility

Generated from `product/accessibility.json` (`appStore`) by `node tools/check-appstore.mjs --write`. Do not edit by hand. The iPhone answers go to App Store Connect (bipe-app `node tools/asc.mjs accessibility`) only after the hand test with people who use these features (bipe-chat/bipe#505), because Apple asks to declare a label only when the common tasks work with it on.

| Label | iPhone |
|---|---|
| VoiceOver | yes |
| Voice Control | yes |
| Larger Text | yes |
| Dark Interface | yes |
| Differentiate Without Color Alone | yes |
| Sufficient Contrast | yes |
| Reduced Motion | yes |
| Captions | no |
| Audio Descriptions | no |

### pt-BR

Acessibilidade: o Bipe funciona com TalkBack, Voice Access, letra grande, tema escuro, avisos que não dependem só da cor, alto contraste e animações desligadas.

### en-US

Accessibility: Bipe works with TalkBack, Voice Access, large text, dark theme, warnings that never rely on colour alone, high contrast and animations turned off.

## Screenshots

### pt-BR

| slug | feature | title | sub |
|---|---|---|---|
| pedidos | requests | Veja quem é quem | Quem é novo chega como pedido. |
| seu-arroba | handles | Seu @, não seu número | Passe o @ e o número fica com você. |
| aviso-golpe | scam-alerts | Avisa quando parece golpe | Pix com pressa ganha um aviso. |
| dados-no-brasil | - | Ninguém vende seus dados | Servidores no Brasil, sem anúncio. |
| empresa | agenda | Sua empresa no mesmo app | Com agenda, catálogo e fila. |
| selo-cnpj | cnpj-badge | Empresa com nome real | O selo traz o nome da Receita. |
| conferir-pix | pix-check | Confira o Pix | Veja o nome e o valor do código antes de pagar. |
| grupos | group-types | Grupos sem barulho | O grupo só toca quando é com você. |
| stickers | stickers | Sticker de qualquer foto | Transforme e mande na conversa. |

### en-US

| slug | feature | title | sub |
|---|---|---|---|
| pedidos | requests | See who's who | Strangers arrive as a request. |
| seu-arroba | handles | Your @, not your number | Share your @ and keep your number. |
| aviso-golpe | scam-alerts | Flags what looks like a scam | A rushed Pix gets a warning. |
| dados-no-brasil | - | Nobody sells your data | Servers in Brazil, no ads. |
| empresa | agenda | Your business, same app | With an agenda, a catalog and a queue. |
| selo-cnpj | cnpj-badge | Real business names | The seal shows the registered name. |
| conferir-pix | pix-check | Check the Pix | See the name and the amount in the code before you pay. |
| grupos | group-types | Quiet groups | A group only rings when it's about you. |
| stickers | stickers | A sticker from any photo | Make one and send it in the chat. |

## App Privacy

Source: bipe-app `ios/Bipe/PrivacyInfo.xcprivacy` (with the manifests of the two extensions), checked against `product/data.json` and the bipe-app code (30 October 2026). The manifest and this table must say the same. Bipe does not track (`NSPrivacyTracking` is false), so no data type is used for tracking. The app has no telemetry (bipe-chat/bipe#55): no Sentry, no PostHog, so no crash or performance data leaves the phone.

| Data type | Collected | Linked to the person | Purpose | data.json item |
|---|---|---|---|---|
| Email Address | Yes, optional | Yes | App Functionality | recovery-email |
| Precise Location | Yes, only when the person shares a location | Yes | App Functionality | messages |
| Phone Number | Yes, optional: the number the person links to the account | Yes | App Functionality | phone-number |
| Contacts | Yes, when the person shares a contact, and the address-book numbers the app sends to `POST /v1/contacts/lookup` to find people on Bipe | No | App Functionality | messages |
| Photos or Videos | Yes | No | App Functionality | media |
| Audio Data | Yes, voice messages | No | App Functionality | media |
| User ID | Yes | Yes | App Functionality, Analytics | account, app-growth |
| Device ID | Yes | Yes | App Functionality | account, push |
| Product Interaction | Yes | Yes | Analytics | app-growth |
| Other Diagnostic Data | Yes, only when the person sends a problem report | Yes | App Functionality | problem-reports |

Decisions (21 October 2026, mz can overrule):

- Product Interaction is linked: `app-growth` keys each account by an HMAC with a secret the server holds, so the server can link it back to the account.
- Product Interaction stays declared although the app sends no analytics (3 December 2026, bipe-chat/bipe#1636). Apple counts data as collected when it leaves the device and the developer keeps it longer than the request needs. The server derives the `app-growth` milestones from the app's own API and Matrix requests and keeps them `retentionDaysKept` days (`registries/growth-events.json`), so the data is collected even though no analytics code runs in the app.
- Crash Data and Performance Data are not collected: nothing in the app produces them since bipe-chat/bipe#55. Problem-report logs are Other Diagnostic Data.
- Phone Number is declared (30 October 2026): the number a person links to the account stays on the server, encrypted (`phone-number` in `data.json`).
- Location, Contacts, Photos or Videos and Audio Data stay declared. Since `e2ee-only-rooms` (parity.json, bipe-chat/bipe#78) the apps and the server make only end-to-end encrypted rooms, so the server cannot read them in chats. Only sticker packs stay readable by the server (ADR 0033: pack images are account data or room state, not encrypted).
- Contacts includes the address-book lookup. `data.json` has no item for the lookup yet, so its retention is open (unverified, 30 October 2026).

## Age rating

Answers for the App Store questionnaire (2025 version). Expected result: 13+ or 16+, set by Apple from the answers. bipe-app `node tools/asc.mjs appstore` sends this table to App Store Connect: each question maps to the API attributes of `ageRatingDeclarations`, so a row that is missing or unknown stops the run. "None" is the lowest level of a content question.

| Question | Answer | Reason |
|---|---|---|
| Violence, horror, sexual content, nudity, profanity, weapons, drugs, alcohol, tobacco, gambling, simulated gambling, contests | None | The app has no such content of its own. |
| Mature or suggestive themes | None | The app has no such content of its own. |
| Medical or treatment information | None | The app gives no health advice. |
| Health or wellness topics | No | The app has no health or wellness content. |
| User-generated content | Yes | People send each other text, photos, voice and stickers. |
| Messaging and chat | Yes | Bipe is a messaging app. |
| Shared location | Yes | A person can send a location in a chat (App Privacy: Precise Location). |
| Social media | No | There is no public feed. People reach each other by @ or invite. |
| Dating and relationships | No | The app has no dating features. |
| Unrestricted web access | No | Links open in the system browser. The app has no browser of its own. |
| Advertising | No | Bipe has no ads (ADR 0008). |
| Loot boxes | No | The app sells nothing. |
| Parental controls | No | The app has none. |
| Age assurance | No | The app reads the age range the system gives; it does not verify age itself. |
