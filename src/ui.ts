"use client";

export * from "./ui/tokens.js";
export { JimboButton, type JimboButtonProps } from "./ui/JimboButton.js";
export { JimboTextArea, type JimboTextAreaProps } from "./ui/JimboTextArea.js";
export { JimboPanel, type JimboPanelProps } from "./ui/JimboPanel.js";
export { JimboBackground } from "./ui/JimboBackground.js";
export { JimboApp, type JimboAppProps, type JimboAppVariant } from "./ui/JimboApp.js";
export { JimboInset, type JimboInsetProps } from "./ui/JimboInset.js";
export { JimboWordmark, type JimboWordmarkProps } from "./ui/JimboWordmark.js";
export {
  JimboSectionHeader,
  type JimboSectionHeaderProps,
  type JimboSectionTone,
} from "./ui/JimboSectionHeader.js";
export {
  JimboText,
  type JimboTextProps,
  type JimboTextSize,
  type JimboTextTone,
} from "./ui/jimboText.js";
export { JimboBadge, type JimboBadgeProps, type JimboBadgeTone } from "./ui/JimboBadge.js";
export { JimboIconButton, type JimboIconButtonProps, type JimboIconButtonTone } from "./ui/JimboIconButton.js";
export {
  JimboStack,
  JimboRow,
  type JimboLayoutProps,
  type JimboRowProps,
  type JimboGap,
  type JimboAlign,
  type JimboJustify,
} from "./ui/JimboLayout.js";
export { JimboGrid, type JimboGridProps } from "./ui/JimboGrid.js";
export { JimboSpacer, type JimboSpacerProps } from "./ui/JimboSpacer.js";
export {
  JimboTape,
  JimboTapeCell,
  type JimboTapeProps,
  type JimboTapeCellProps,
} from "./ui/JimboTape.js";
export { JimboDivider, type JimboDividerProps } from "./ui/JimboDivider.js";
export { JimboStatusPill, type JimboStatusPillProps, type JimboStatus } from "./ui/JimboStatusPill.js";
export { JimboErrorBlock, type JimboErrorBlockProps } from "./ui/JimboErrorBlock.js";
export { JimboMascot, type JimboMascotProps } from "./ui/JimboMascot.js";
export {
  JimboOrbitalMenu,
  type JimboOrbitalMenuProps,
  type JimboOrbitalMenuItem,
} from "./ui/JimboOrbitalMenu.js";
export { JimboSeedCopyChip, type JimboSeedCopyChipProps } from "./ui/JimboSeedCopyChip.js";
export { JimboSpinner, type JimboSpinnerProps } from "./ui/JimboSpinner.js";
export { JimboTextInput, type JimboTextInputProps } from "./ui/JimboTextInput.js";
export { JimboInnerPanel, type JimboInnerPanelProps, JimboModal, type JimboModalProps } from "./ui/panel.js";

// Side-effect: design system CSS custom properties + component classes
import "./ui/jimbo.css";
export { JimboOuterTab, type JimboOuterTabProps, type JimboOuterTabTone } from "./ui/JimboOuterTab.js";
export { JimboSwipeDeck, type JimboSwipeDeckProps } from "./ui/JimboSwipeDeck.js";
export { JimboBox, type JimboBoxProps } from "./ui/JimboBox.js";
export { JimboCanvasSurface, type JimboCanvasSurfaceProps } from "./ui/JimboCanvasSurface.js";
export {
  JimboSpriteStage,
  JimboSpriteLayer,
  type JimboSpriteStageProps,
  type JimboSpriteLayerProps,
} from "./ui/JimboSpriteStage.js";
export { JimboFooterBar, type JimboFooterBarProps } from "./ui/JimboFooterBar.js";
export { JimboZoneRail, type JimboZoneRailProps } from "./ui/JimboZoneRail.js";
export {
  JIMBO_ZONE_META,
  normalizeJimboZone,
  type JimboZoneKey,
  type JimboZoneInput,
  type JimboZoneMeta,
} from "./ui/zoneMeta.js";
export { JimboClausePill, type JimboClausePillProps } from "./ui/JimboClausePill.js";
export {
  JimboClauseCard,
  JimboAddSlotTile,
  JimboDragGhost,
  type JimboClauseCardProps,
  type JimboAddSlotTileProps,
  type JimboDragGhostProps,
} from "./ui/JimboClauseCard.js";
export {
  JimboTallyBar,
  JimboResultRow,
  type JimboTallyBarProps,
  type JimboResultRowProps,
} from "./ui/JimboResultRow.js";

