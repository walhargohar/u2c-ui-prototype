# Unreal Editor Utility Widget Implementation Notes

These notes are for recreating the web prototype as an Unreal Editor Utility Widget.

## Recommended Naming

- Main widget: `EUW_UnrealToGaussianSplat`
- Main widget switcher: `WS_MainScreen`
- Setup screen: `WBP_U2C_SetupScreen`
- Confirm screen: `WBP_U2C_ConfirmCapture`
- Capture progress screen: `WBP_U2C_CaptureProgress`
- Tab buttons: `Btn_Tab_Essentials`, `Btn_Tab_CaptureSettings`, `Btn_Tab_DatasetReport`, `Btn_Tab_Tips`
- Tab content widgets: `Panel_Essentials`, `Panel_CaptureSettings`, `Panel_DatasetReport`, `Panel_Tips`
- Render mode enum/variable: `EU2CRenderMethod` with `Screenshot` and `MovieRenderQueue`
- Capture target enum/variable: `EU2CCaptureTargetHint` with `Interior`, `Exterior`, and `Product`

## UI Behavior

- Only one tab can be active at a time.
- Only one capture target hint can be selected at a time.
- Only one render method can be selected at a time.
- `MRQ Settings` should be hidden unless render method is `MRQ`.
- `Temporal Samples` and `Spatial Samples` should be editable only when `AA Method` is `None`; otherwise they should be disabled.
- Dataset path should be shared between `Capture Settings` and `Dataset Report`.
- If the selected directory does not contain a valid exported dataset, report stats should show `N/A`.

## Suggested Data Binding

- `Capture Settings` tab writes to the same config object currently used by `ColmapConfig`.
- `Dataset Report` should call backend/report helper nodes whenever the directory changes or the user presses refresh.
- `Start Capture` should switch to a confirmation screen first, then to a dedicated capture progress screen.

## Visual Guidance

- Keep the active selection state bright green and obvious.
- Keep inactive choices dark and quiet.
- Use compact panels; avoid nested card-like layouts where possible.
- Allow scrolling when needed, but always keep enough bottom padding so the final buttons are not clipped.
