"use client";

import { useAppearance } from "@/components/ui/appearance";
import { Disclosure } from "@/components/ui/disclosure";
import { Icon } from "@/components/ui/icon";
import type { Options } from "@/lib/logic/types";

type SettingsProps = { options: Options; onChange: (values: Partial<Options>) => void };

export function DiagramSettings({ options, onChange }: SettingsProps) {
  const { t } = useAppearance();
  const settings = [
    [t.shareNot, t.shareNotHelp, options.shareNot, (checked: boolean) => onChange({ shareNot: checked })],
    [t.twoInputs, t.twoInputsHelp, options.maxFanIn === 2, (checked: boolean) => onChange({ maxFanIn: checked ? 2 : 4 })],
    [t.labels, t.labelsHelp, options.showGateLabels, (checked: boolean) => onChange({ showGateLabels: checked })],
    [t.merge, t.mergeHelp, options.mergeInverted, (checked: boolean) => onChange({ mergeInverted: checked })],
  ] as const;

  return settings.map(([label, help, checked, toggle]) => (
    <label className="check-option" key={label}>
      <span><strong>{label}</strong><small>{help}</small></span>
      <input type="checkbox" checked={checked} onChange={(event) => toggle(event.target.checked)} />
    </label>
  ));
}

export function OptionsMenu(props: SettingsProps) {
  const { t } = useAppearance();
  return <Disclosure panelClass="options-menu" trigger={<><Icon name="sliders" />{t.options}<Icon name="chevron" className="chevron" /></>}>
    {() => <DiagramSettings {...props} />}
  </Disclosure>;
}
