import { isEqual } from "../../../lib/lib.js";
import type { GDDSpecificSchemas } from "../../../lib/types.js";
import { GDDElementBase } from "../lib/_base.js";

export class GDDSelectMultiple extends GDDElementBase {
  protected elInput: HTMLSelectElement | null = null;

  private _options: Record<
    string,
    {
      value: any;
      label: string;
    }
  > = {};

  render(): boolean {
    let initialRender = false;
    const schema = this.schema as GDDSpecificSchemas | undefined;
    if (schema?.gddType !== "select-multiple") return initialRender;
    if (typeof schema.items !== "object") return initialRender;
    if (!Array.isArray(schema.items.enum)) return initialRender;

    const schemaValueEnum = schema.items.enum;
    const selectedValues = Array.isArray(this.value) ? this.value : [];

    if (!this.elInput) {
      initialRender = true;
      this.elInput = document.createElement("select");
      this.elInput.multiple = true;
      this.appendChild(this.elInput);

      this.elInput.onchange = (e) => {
        if (!e.target) return;

        const selectedOptions = (e.target as any)
          .selectedOptions as HTMLCollection;

        const selectedValues: any[] = [];
        for (const selectedOption of selectedOptions) {
          const option =
            this._options[(selectedOption as HTMLOptionElement).value];

          if (option) selectedValues.push(option.value);
        }
        this.emitChangeEvent(selectedValues);
      };
    }

    const options: Record<
      string,
      {
        value: any;
        label: string;
      }
    > = {};

    for (const value of schemaValueEnum || []) {
      const valueStr = `${value}`;
      options[valueStr] = {
        value,
        label: schema.gddOptions.labels?.[valueStr] || valueStr,
      };
    }

    if (!isEqual(options, this._options)) {
      this._options = options;

      for (const value of schemaValueEnum || []) {
        const valueStr = `${value}`;

        const option = this._options[valueStr];
        if (!option) continue;

        const elOption = document.createElement("option");
        this.elInput.appendChild(elOption);
        elOption.value = valueStr;
        elOption.textContent = option.label;
      }
    }

    for (let i = 0; i < this.elInput.children.length; i++) {
      const elOption = this.elInput.children[i];
      if (!(elOption instanceof HTMLOptionElement)) continue;
      const option = this._options[elOption.getAttribute("value") || ""];
      if (!option) continue;

      let isSelected = false;
      for (const value of selectedValues) {
        if (isEqual(value, option.value)) {
          isSelected = true;
          break;
        }
      }
      elOption.selected = isSelected;
    }

    this._renderStyle();
    return initialRender;
  }

  private _renderStyle() {
    if (!this.elInput) return;

    if (this.renderOptions.formStyle === "default") {
    } else {
      // No style
    }
  }
}

window.customElements.define("gdd-select-multiple", GDDSelectMultiple);
