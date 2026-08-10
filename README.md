# pg-gongzhu（抽豬）

台灣夜市常見的抽卡遊戲。

## 規則

- 有號碼 1-5 的卡片
- 抽到數字 1-4：得 1 分並繼續抽卡
- 抽到數字 5（🐷）：得 2 分但遊戲結束

## 遊玩方式

直接開啟 `index.html` 即可在瀏覽器遊玩。

## 技術細節

- 純 HTML + CSS + JavaScript（無 build 階段）
- 響應式設計，支援手機/平板/桌面
- 使用 Kenney.nl CC0 音效資源
- **分數持久化**：透過 Playgrounds Functions `/api/` 路徑使用 `env.KV`（跨沙盒分享最高分）

## 放置位置

此遊戲為獨立 repo，原屬於 `playgrounds/pg-gongzhu/`，已移至 `~/dev/sampot/pg-gongzhu/`

## 授權與署名

見 `ATTRIBUTION.md`。音效來源：Kenney Vleugels（CC0）
