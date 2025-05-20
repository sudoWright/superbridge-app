import { useState } from "react";

import { ActivityFiltersDtoStatus } from "@/codegen/model";
import { useChains } from "@/hooks/use-chains";
import { useModal } from "@/hooks/use-modal";
import { useActivityFiltersState } from "@/state/activity-filters";

import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

export const ActivityFilterModal = () => {
  const chains = useChains();

  const modal = useModal("ActivityFilter");

  const fromChainId = useActivityFiltersState.useFromChainId();
  const setFromChainId = useActivityFiltersState.useSetFromChainId();
  const setToChainId = useActivityFiltersState.useSetToChainId();
  const toChainId = useActivityFiltersState.useToChainId();
  const status = useActivityFiltersState.useStatus();
  const setStatus = useActivityFiltersState.useSetStatus();

  const [localFromChainId, setLocalFromChainId] = useState(fromChainId);
  const [localToChainId, setLocalToChainId] = useState(toChainId);
  const [localStatus, setLocalStatus] = useState(status);

  const onClear = () => {
    setLocalFromChainId(null);
    setLocalToChainId(null);
    setLocalStatus(null);
  };

  const onSave = () => {
    setFromChainId(localFromChainId);
    setToChainId(localToChainId);
    setStatus(localStatus);

    modal.close();
  };

  return (
    <Dialog open={modal.isOpen} onOpenChange={modal.close}>
      <DialogContent>
        <DialogHeader className="flex flex-col gap-2 items-center text-center p-6 border-b border-muted">
          <DialogTitle className="font-heading text-lg">Filters</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col px-6 divide-y divide-muted">
          <div className="flex justify-between items-center py-6">
            <Label htmlFor="originChain">Origin</Label>

            <Select
              onValueChange={(e) => {
                if (e === "any") setLocalFromChainId(null);
                else setLocalFromChainId(parseInt(e));
              }}
              value={localFromChainId?.toString() ?? ""}
            >
              <SelectTrigger className="w-[180px]" id="originChain">
                <SelectValue placeholder="Any chain" />
              </SelectTrigger>
              <SelectContent className="max-h-[280px]">
                {localFromChainId !== null && (
                  <SelectItem value={"any"}>Any chain</SelectItem>
                )}
                {chains.map((c) => (
                  <SelectItem
                    key={`from-filter-${c.id}`}
                    value={c.id.toString()}
                  >
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-between items-center py-6">
            <Label htmlFor="destinationChain">Destination</Label>
            <Select
              onValueChange={(e) => {
                if (e === "any") setLocalToChainId(null);
                else setLocalToChainId(parseInt(e));
              }}
              value={localToChainId?.toString() ?? ""}
            >
              <SelectTrigger className="w-[180px]" id="destinationChain">
                <SelectValue placeholder="Any chain" />
              </SelectTrigger>
              <SelectContent className="max-h-[280px]">
                {localToChainId !== null && (
                  <SelectItem value={"any"}>Any chain</SelectItem>
                )}

                {chains.map((c) => (
                  <SelectItem key={`to-filter-${c.id}`} value={c.id.toString()}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-between items-center py-6">
            <Label htmlFor="bridgeStatus">Status</Label>
            <Select
              onValueChange={(e) => {
                if (e === "all") setLocalStatus(null);
                else setLocalStatus(e as ActivityFiltersDtoStatus);
              }}
              value={localStatus ?? ""}
            >
              <SelectTrigger className="w-[180px]" id="bridgeStatus">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                {localStatus !== null && (
                  <SelectItem value={"all"}>All</SelectItem>
                )}
                <SelectItem value={ActivityFiltersDtoStatus.Pending}>
                  Pending
                </SelectItem>
                <SelectItem value={ActivityFiltersDtoStatus.Done}>
                  Done
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="p-6 border-t border-muted flex flex-row justify-between	">
          <Button variant={"ghost"} size={"sm"} onClick={onClear}>
            Clear all
          </Button>
          <Button onClick={onSave} size={"sm"}>
            Apply filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
