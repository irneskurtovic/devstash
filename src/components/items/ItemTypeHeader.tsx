import { NewItemDialog } from "@/components/items/NewItemDialog";
import {
  isCreatableItemType,
  itemTypeLabel,
  itemTypeSingularLabel,
  type SystemItemType,
} from "@/lib/constants/item-types";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";

// /items/[type] heading: type icon and plural label, plus an "Add <Type>" button for creatable types.
export function ItemTypeHeader({ itemType }: { itemType: SystemItemType }) {
  const { icon: Icon, textClass, bgClass } = getItemTypeStyle(itemType.icon);

  return (
    <header className="flex items-center gap-3">
      <div className={cn("flex size-10 items-center justify-center rounded-lg", bgClass)}>
        <Icon className={cn("size-5", textClass)} aria-hidden />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">{itemTypeLabel(itemType.name)}</h1>
      {isCreatableItemType(itemType.name) && (
        <NewItemDialog
          defaultType={itemType.name}
          label={`Add ${itemTypeSingularLabel(itemType.name)}`}
          variant="outline"
          className="ml-auto"
          iconClassName={textClass}
        />
      )}
    </header>
  );
}
