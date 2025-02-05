import { BridgeConfigDto } from "@/codegen/model";
import { AppConfig } from "@/types/app-config";

export const parseApp = ({
  dto,
}: {
  dto: BridgeConfigDto;
  host: string;
  url: string;
}): AppConfig => {
  return {
    head: {
      title: dto.metadata.title ?? "",
      description: dto.metadata.description ?? "",
      favicon: dto.metadata.imageFavicon ?? "",
      og: dto.metadata.imageOg ?? "",
    },
    tos: dto.tos,
    theme: dto.theme ?? {},
    links: dto.links,
    metadata: {
      gId: dto.metadata.googleAnalyticsId ?? "",
      postHogKey: dto.metadata.postHogKey ?? "",
      postHogHost: dto.metadata.postHogHost ?? "",
      sentryDsn: dto.metadata.sentryDsn ?? "",
    },
  };
};
