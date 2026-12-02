/**
 * ABMobileViewMenu
 * A bar of buttons: go Back, or open another Page.
 * A button can be disabled by a simple rule on a datacollection's cursor
 * (e.g. only allow "Edit" while Status is Draft).
 */

import ABMobileViewMenuCore from "../../core/mobile/ABMobileViewMenuCore.js";

export default class ABMobileViewMenu extends ABMobileViewMenuCore {
   async init() {
      // nothing to load: the page loads our datacollection (if any)
   }

   cursor() {
      if (!this.settings.dataviewID) return null;
      try {
         return this.datacollection?.getCursor() || null;
      } catch {
         return null;
      }
   }

   isDisabled(button) {
      if (!button.useRule) return false;
      return !this.rulePasses(this.cursor());
   }

   buttonClick(button) {
      if (this.isDisabled(button)) return;

      if (button.action == "page") {
         const page = this.application.pageByID(button.pageID);
         page?.show(true);
         return;
      }

      this.AB.$f7.view.main.router.back();
   }

   cyTag(button) {
      return `mobile-menu_button_${this.id}_${button.id}`;
   }

   buttonHTML($h, button) {
      const classes = ["button", "button-large", "button-fill"];
      if (button.color) classes.push(`color-${button.color}`);
      if (this.isDisabled(button)) classes.push("disabled");

      let icon = "";
      if (button.icon) {
         icon = $h`<i class="icon f7-icons">${button.icon}</i> `;
      } else if (button.action == "back") {
         icon = $h`<i class="icon icon-back"></i> `;
      }

      return $h`
<a
   href="#"
   class=${classes.join(" ")}
   data-cy=${this.cyTag(button)}
   onClick=${() => this.buttonClick(button)}
>${icon}${button.label}</a>`;
   }

   html($h) {
      const buttons = this.buttons();
      if (buttons.length == 0) {
         return () => $h`<span></span>`;
      }

      if (this.settings.orientation == "y") {
         return () => $h`
<div class="block ab-mobile-menu" data-cy=${`mobile-menu_${this.id}`}>
   ${buttons.map((b) => $h`<p class="segmented">${this.buttonHTML($h, b)}</p>`)}
</div>`;
      }

      return () => $h`
<div class="block ab-mobile-menu" data-cy=${`mobile-menu_${this.id}`}>
   <div class="grid grid-gap" style=${`grid-template-columns: repeat(${buttons.length}, 1fr);`}>
      ${buttons.map((b) => this.buttonHTML($h, b))}
   </div>
</div>`;
   }
}
