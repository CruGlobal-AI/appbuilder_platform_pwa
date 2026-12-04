/**
 * ABMobileViewDetail
 * Show fields of a datacollection's cursor record.
 * Each field is shown as a "normal" row (label + value), a "title"
 * (large heading) or a "total" (colored bar with label + value).
 */

import ABMobileViewDetailCore from "../../core/mobile/ABMobileViewDetailCore.js";

export default class ABMobileViewDetail extends ABMobileViewDetailCore {
   async init() {
      const dc = this.datacollection;
      if (!dc) return;

      // The Page only redraws when the DC's store state changes, and a
      // cursor change doesn't touch it. Nudge the store so we redraw.
      // (same trick as ABMobileViewList / Grid)
      this._onCursor = () => {
         const allVals = dc.$state[dc.id];
         dc.$state[dc.id] = allVals;
      };
      dc.on("changeCursor", this._onCursor);
   }

   destroy() {
      if (this._onCursor) {
         this.datacollection?.removeListener("changeCursor", this._onCursor);
         this._onCursor = null;
      }
      super.destroy?.();
   }

   cursor() {
      try {
         return this.datacollection?.getCursor() || null;
      } catch {
         return null;
      }
   }

   cyTag(part, field) {
      return `mobile-detail_${part}_${this.id}_${field.id}`;
   }

   value($h, field, record) {
      if (field.key == "image") {
         const id = record[field.columnName];
         if (!id) return "";
         const url = field.urlImage ? field.urlImage(id) : `/file/${id}`;
         return $h`<img class="ab-mobile-detail-image" src=${url} />`;
      }

      try {
         return field.format(record);
      } catch {
         return record[field.columnName] ?? "";
      }
   }

   titleHTML($h, field, record) {
      return $h`
<div class="block-title block-title-large" data-cy=${this.cyTag(
         "value",
         field,
      )}>
   ${this.value($h, field, record)}
</div>`;
   }

   totalHTML($h, field, record) {
      return $h`
<div class="block">
   <div class="ab-mobile-detail-total">
      <span>${field.label}</span>
      <strong data-cy=${this.cyTag("value", field)}>${this.value(
         $h,
         field,
         record,
      )}</strong>
   </div>
</div>`;
   }

   rowsHTML($h, rows, record) {
      return $h`
<div class="list inset">
   <ul>
      ${rows.map(
         ({ field }) => $h`
      <li class="item-content">
         <div class="item-inner">
            ${
               this.settings.showLabel
                  ? $h`<div class="item-title">${field.label}</div>`
                  : ""
            }
            <div class="item-after" data-cy=${this.cyTag("value", field)}>
               ${this.value($h, field, record)}
            </div>
         </div>
      </li>`,
      )}
   </ul>
</div>`;
   }

   style($h) {
      return $h`
<style>
   .ab-mobile-detail-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-radius: 8px;
      background: var(--f7-color-green);
      color: #fff;
      font-size: 18px;
   }
   .ab-mobile-detail-image {
      max-width: 100%;
      max-height: 200px;
   }
</style>`;
   }

   html($h) {
      return () => {
         const fields = this.detailFields();
         const wrap = (body) => $h`
<div class="ab-mobile-detail" data-cy=${`mobile-detail_${this.id}`}>
   ${this.style($h)}
   ${body}
</div>`;

         if (!this.datacollection || fields.length == 0) {
            return wrap(
               $h`<div class="block">${this.AB.Label()(
                  "No fields to show.",
               )}</div>`,
            );
         }

         const record = this.cursor();
         if (!record) {
            return wrap(
               $h`<div class="block" data-cy=${`mobile-detail_empty_${this.id}`}>${
                  this.settings.emptyText
               }</div>`,
            );
         }

         // keep the picked order; group back to back "normal" rows into
         // one inset list
         const parts = [];
         let rows = [];
         const flush = () => {
            if (rows.length) parts.push(this.rowsHTML($h, rows, record));
            rows = [];
         };
         fields.forEach((f) => {
            if (f.style == "normal") {
               rows.push(f);
               return;
            }
            flush();
            parts.push(
               f.style == "title"
                  ? this.titleHTML($h, f.field, record)
                  : this.totalHTML($h, f.field, record),
            );
         });
         flush();

         return wrap(parts);
      };
   }
}
