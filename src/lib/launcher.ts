import { Command } from "@tauri-apps/plugin-shell";
import { arch, platform } from "@tauri-apps/plugin-os";

export type LoaderType = "Vanilla" | "Fabric" | "Forge";

export type LauncherProfile = {
  id: string;
  name: string;
  version: string;
  loader: LoaderType;
  description: string;
  favorite: boolean;
  icon: string;
  ramGb: number;
  jvmArgs: string;
};

export type JavaInstallation = {
  label: string;
  path: string;
  version: string;
  source: "system" | "bundled" | "download";
};

export type MinecraftLaunchPlan = {
  profileId: string;
  profileName: string;
  minecraftVersion: string;
  loader: LoaderType;
  javaPath: string;
  jvmArgs: string[];
  gameArgs: string[];
  memory: {
    min: string;
    max: string;
  };
  instanceDirectory: string;
  commandPreview: string;
};

export type LaunchOverlayState = {
  status: string;
  progress: number;
  logs: string[];
};

export type LaunchResult = {
  launched: boolean;
  message: string;
};

const isTauriRuntime = () => "__TAURI_INTERNALS__" in window;

const shellQuote = (value: string) => (value.includes(" ") ? `"${value}"` : value);

export const detectJavaInstallations = async (): Promise<JavaInstallation[]> => {
  if (!isTauriRuntime()) {
    return [
      {
        label: "Browser preview Java",
        path: "java",
        version: "Preview mode",
        source: "system",
      },
    ];
  }

  const os = await platform();
  const cpu = await arch();

  return [
    {
      label: `System Java (${os}/${cpu})`,
      path: "java",
      version: "Auto-detected",
      source: "system",
    },
  ];
};

export const createMinecraftLaunchPlan = ({
  profile,
  minecraftVersion,
  loader,
  ramGb,
  customJvmArgs,
  javaPath,
}: {
  profile: LauncherProfile;
  minecraftVersion: string;
  loader: LoaderType;
  ramGb: number;
  customJvmArgs: string;
  javaPath?: string;
}): MinecraftLaunchPlan => {
  const normalizedJavaPath = javaPath || "java";
  const instanceDirectory = `.eclipse/instances/${profile.id}`;
  const memory = {
    min: `${Math.max(1, Math.floor(ramGb / 2))}G`,
    max: `${ramGb}G`,
  };
  const loaderMainClass: Record<LoaderType, string> = {
    Vanilla: "net.minecraft.client.main.Main",
    Fabric: "net.fabricmc.loader.impl.launch.knot.KnotClient",
    Forge: "net.minecraftforge.bootstrap.ForgeBootstrap",
  };
  const jvmArgs = [
    `-Xms${memory.min}`,
    `-Xmx${memory.max}`,
    "-Dfile.encoding=UTF-8",
    "-Dminecraft.launcher.brand=eclipse-client",
    "-Dminecraft.launcher.version=1.0.0",
    ...customJvmArgs.split(" ").filter(Boolean),
  ];
  const gameArgs = [
    "--version",
    minecraftVersion,
    "--gameDir",
    instanceDirectory,
    "--assetsDir",
    ".eclipse/assets",
    "--assetIndex",
    minecraftVersion,
    "--accessToken",
    "${MINECRAFT_ACCESS_TOKEN}",
    "--userType",
    "msa",
  ];
  const commandParts = [
    normalizedJavaPath,
    ...jvmArgs,
    "-cp",
    `.eclipse/libraries/${loader.toLowerCase()}-${minecraftVersion}.jar`,
    loaderMainClass[loader],
    ...gameArgs,
  ];

  return {
    profileId: profile.id,
    profileName: profile.name,
    minecraftVersion,
    loader,
    javaPath: normalizedJavaPath,
    jvmArgs,
    gameArgs,
    memory,
    instanceDirectory,
    commandPreview: commandParts.map(shellQuote).join(" "),
  };
};

export const launchMinecraft = async (plan: MinecraftLaunchPlan): Promise<LaunchResult> => {
  if (!isTauriRuntime()) {
    return {
      launched: false,
      message: "Browser preview mode: native Tauri launch command was not executed.",
    };
  }

  const command = Command.create("java", [
    ...plan.jvmArgs,
    "-cp",
    `.eclipse/libraries/${plan.loader.toLowerCase()}-${plan.minecraftVersion}.jar`,
    plan.loader === "Vanilla"
      ? "net.minecraft.client.main.Main"
      : plan.loader === "Fabric"
        ? "net.fabricmc.loader.impl.launch.knot.KnotClient"
        : "net.minecraftforge.bootstrap.ForgeBootstrap",
    ...plan.gameArgs,
  ]);

  await command.spawn();

  return {
    launched: true,
    message: `Launched ${plan.profileName} with ${plan.loader} ${plan.minecraftVersion}.`,
  };
};
