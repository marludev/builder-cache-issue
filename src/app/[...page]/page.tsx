import { fetchOneEntry } from "@builder.io/sdk-react-nextjs";
import { revalidateTag, unstable_cache } from "next/cache";

// Builder Public API Key set in .env file
const PUBLIC_API_KEY = process.env.NEXT_PUBLIC_BUILDER_API_KEY!;

const getCachedTime = unstable_cache(
  async () => {
    const currentTime = new Date().toLocaleTimeString();
    console.log(`[new value]unique-key-for-time ${currentTime}`);
    return currentTime;
  },
  ["unique-key-for-time"], // Clave única
  {
    // El tag que vamos a intentar invalidar
    tags: ["test-time-tag"],
  }
);

async function revalidateAction() {
  "use server";
  console.log("[Server Action] invalidate test-time-tag");
  revalidateTag("test-time-tag");
}

const getGlobalSettingsSDK = unstable_cache(
  async () => {
    const res = await fetchOneEntry({
      model: "global-settings",
      apiKey: PUBLIC_API_KEY,
    }).then((data) => data?.data);

    console.log(
      `[new value]global-settings-sdk ${res?.productCard.addToCartText}`
    );

    return res;
  },
  ["global-settings-sdk"],
  {
    tags: ["global-settings-sdk"],
  }
);

async function revalidateActionBuilderSDK() {
  "use server";
  console.log("[Server Action] invalidate global-settings-sdk");
  revalidateTag("global-settings-sdk");
}

const getGlobalSettings = unstable_cache(
  async () => {
    const res = await fetch(
      "https://cdn.builder.io/api/v3/content/global-settings?apiKey=bdb8e969be7142d98f4b553f41f4ef66&cachebust=true&noCache=true"
    )
      .then((res) => res.json())
      .then((data) => {
        return data.results.at(0).data;
      });

    console.log(`[new value]global-settings ${res?.productCard.addToCartText}`);
    return res;
  },
  ["global-settings"],
  {
    tags: ["global-settings"],
  }
);

async function revalidateActionBuilder() {
  "use server";
  console.log("[Server Action] invalidate global-settings");
  revalidateTag("global-settings");
}

export default async function Page() {
  const time = await getCachedTime();
  const builderSDK = await getGlobalSettingsSDK();
  const builder = await getGlobalSettings();

  return (
    <>
      <div
        style={{
          fontFamily: "sans-serif",
          textAlign: "center",
          marginTop: "50px",
        }}
      >
        <h1>Cache Test Page</h1>
        <p>This value should only change after pressing the button.</p>
        <div
          style={{
            fontSize: "2rem",
            margin: "20px",
            padding: "20px",
            border: "1px solid #ccc",
          }}
        >
          <strong>{time}</strong>
        </div>

        <form action={revalidateAction}>
          <button
            className="button-style"
            type="submit"
            style={{ padding: "10px 20px", fontSize: "1rem" }}
          >
            revalidate
          </button>
        </form>
      </div>
      <div
        style={{
          fontFamily: "sans-serif",
          textAlign: "center",
          marginTop: "50px",
        }}
      >
        <h1>Cache Test Builder SDK</h1>
        <p>This value should only change after pressing the button.</p>
        <div
          style={{
            fontSize: "2rem",
            margin: "20px",
            padding: "20px",
            border: "1px solid #ccc",
          }}
        >
          <strong>{builderSDK?.productCard.addToCartText}</strong>
        </div>

        <form action={revalidateActionBuilderSDK}>
          <button
            type="submit"
            style={{ padding: "10px 20px", fontSize: "1rem" }}
          >
            revalidate
          </button>
        </form>
      </div>
      <div
        style={{
          fontFamily: "sans-serif",
          textAlign: "center",
          marginTop: "50px",
        }}
      >
        <h1>Cache Builder API</h1>
        <p>This value should only change after pressing the button.</p>
        <div
          style={{
            fontSize: "2rem",
            margin: "20px",
            padding: "20px",
            border: "1px solid #ccc",
          }}
        >
          <strong>{builder?.productCard.addToCartText}</strong>
        </div>

        <form action={revalidateActionBuilder}>
          <button
            className="button-style"
            type="submit"
            style={{ padding: "10px 20px", fontSize: "1rem" }}
          >
            revalidate
          </button>
        </form>
      </div>
    </>
  );
}
