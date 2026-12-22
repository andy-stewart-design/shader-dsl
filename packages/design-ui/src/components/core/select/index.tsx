import { Select as BaseSelect } from "@base-ui/react/select";
import IconCheck from "../icons/check";
import IconChevronDown from "../icons/chevron-down";
import s from "./style.module.css";

export type SelectOption<Value extends string = string> = {
  value: Value;
  label: string;
};

export type SelectProps<Value extends string = string> = {
  id?: string;
  "aria-label"?: string;
  disabled?: boolean;
  options: readonly SelectOption<Value>[];
  value: NoInfer<Value>;
  onValueChange: (value: NoInfer<Value>) => void;
};

export default function Select<Value extends string>({
  id,
  "aria-label": ariaLabel,
  disabled,
  options,
  value,
  onValueChange,
}: SelectProps<Value>) {
  return (
    <BaseSelect.Root<Value>
      items={options}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next);
      }}
    >
      <BaseSelect.Trigger id={id} aria-label={ariaLabel} className={s.trigger}>
        <BaseSelect.Value />
        <IconChevronDown size={12} />
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner className={s.positioner} align="start">
          <BaseSelect.Popup className={s.popup} data-mode="overlay">
            <BaseSelect.List className={s.list}>
              {options.map(({ value, label }) => (
                <BaseSelect.Item
                  key={value}
                  value={value}
                  label={label}
                  className={s.item}
                >
                  <BaseSelect.ItemText>{label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator aria-hidden="true">
                    <IconCheck size={12} />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
