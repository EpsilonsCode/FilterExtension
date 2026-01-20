import { useEffect, useState } from "react";
import "@pages/options/Options.css";
import "@assets/styles/tailwind.css";
import Filter from "@src/lib/model/Filter";
import * as Storage from "@src/lib/StorageHandler";
import browser from "webextension-polyfill";

import { RegisterUserScriptMessage, UnegisterUserScriptMessage } from "@src/lib/Message";
import { MATCHES, WORLD_ID } from "@src/lib/Constants";
import { mapReplacer, mapReviver } from "@src/lib/Util";

export default function Options() {
  const [filters, setFilters] = useState<Filter[]>([]);
  const [userScriptsGranted, setUserScriptsGranted] = useState<boolean | null>(null); // null = loading

  async function refreshFilters() {
    const filtersFromDB = await Storage.getAllFiltersFromDatabase();
    setFilters(filtersFromDB);
  }

  useEffect(() => {
    refreshFilters();
  }, []);

  // Check userScripts permission on mount
  useEffect(() => {
    async function checkPermission() {
      try {
        const granted = await browser.permissions.contains({ permissions: ["userScripts"] });
        setUserScriptsGranted(granted);
      } catch (err) {
        console.error(err);
        setUserScriptsGranted(false);
      }
    }
    checkPermission();
  }, []);

  async function addFilter(name: string) {
    const filter = await Storage.addFilterToDatabase(name);
    const userScript: browser.UserScripts.RegisteredUserScript = {
      id: filter.id,
      js: [],
      worldId: WORLD_ID,
      matches: [filter.filterOptions.matches],
    };
    await browser.runtime.sendMessage({
      type: "registerUserScript",
      script: userScript,
    });
    await refreshFilters();
  }

  async function handleClickCreateFilter() {
    const userInput = prompt("Please enter Filter name:");
    if (userInput && userInput.length > 0) {
      addFilter(userInput);
    }
  }

  async function handleClickImportFilter() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const importedFilter: Partial<Filter> = JSON.parse(text, mapReviver);

        if (!importedFilter.name) {
          alert("Invalid filter file: missing name");
          return;
        }

        // Add the imported filter to the database
        const newFilter = await Storage.addFilterToDatabase(importedFilter.name);

        // Merge other properties from the imported JSON if needed
        // (e.g., filterOptions, models, etc.)
        if (importedFilter.filterOptions) newFilter.filterOptions = importedFilter.filterOptions;
        if (importedFilter.websiteModel) newFilter.websiteModel = importedFilter.websiteModel;
        if (importedFilter.trainModel) newFilter.trainModel = importedFilter.trainModel;
        if (importedFilter.addModel) newFilter.addModel = importedFilter.addModel;
        if (importedFilter.imageModel) newFilter.imageModel = importedFilter.imageModel;
        if (importedFilter.data) newFilter.data = importedFilter.data;
        if (importedFilter.websites) newFilter.websites = importedFilter.websites;

        await Storage.updateFilterInDatabase(newFilter);

        // Register user script for the new filter
        const userScript: browser.UserScripts.RegisteredUserScript = {
          id: newFilter.id,
          js: [],
          worldId: WORLD_ID,
          matches: [newFilter.filterOptions.matches],
        };
        await browser.runtime.sendMessage({
          type: "registerUserScript",
          script: userScript,
        } as RegisterUserScriptMessage);

        // Refresh the list
        refreshFilters();
      } catch (err) {
        console.error("Failed to import filter:", err);
        alert("Failed to import filter. Make sure it's a valid JSON export.");
      }
    };
    input.click();
  }

  function UserScriptsPermissionButton() {
    const [loading, setLoading] = useState(false);

    async function handleGrantClick() {
      setLoading(true);
      try {
        const ok = await browser.permissions.request({ permissions: ["userScripts"] });
        setUserScriptsGranted(ok); // <- this triggers re-render
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    return (
      <div className="flex justify-center mt-10">
        <button
          onClick={handleGrantClick}
          disabled={loading}
          className="px-4 py-2 rounded bg-blue-500 text-white disabled:bg-gray-400"
        >
          {loading ? "Requesting userScripts permission..." : "Grant access to userScripts API"}
        </button>
      </div>
    );
  }

  // --- Render loading state while checking permissions
  if (userScriptsGranted === null) {
    return <div className="flex justify-center mt-10">Checking permissions...</div>;
  }

  // Only show permission button if not granted
  if (!userScriptsGranted) {
    return <UserScriptsPermissionButton />;
  }

  // --- Render the main UI if permission is granted
  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex justify-center gap-4">
        <button
          className="create-filter rounded-xl px-4 py-2 border border-purple-300 text-purple-700 hover:bg-purple-50 transition"
          onClick={handleClickCreateFilter}
        >
          Create Filter
        </button>

        <button
          id="import-filter"
          onClick={handleClickImportFilter}
          className="rounded-xl px-4 py-2 border border-blue-300 text-blue-700 hover:bg-blue-50 transition"
        >
          Import Filter
        </button>
      </div>

      <h1 className="text-2xl font-semibold border-b pb-2">Existing Rules</h1>

      <div className="space-y-3">
        {filters.map((filter: Filter) => (
          <FilterDiv key={filter.id} filter={filter} refresh={refreshFilters} />
        ))}
      </div>
    </div>
  );
}

function FilterDiv({ filter, refresh }: { filter: Filter; refresh: () => Promise<void> }) {
  function handleClickOptions() {
    browser.windows.create({
      url: browser.runtime.getURL("src/pages/options_popup/index.html?filter=" + filter.id),
      type: "popup",
      width: 800,
      height: 800,
    });
  }

  async function handleClickExport() {
    Storage.getFilterFromDatabase(filter.id).then(async (filter) => {
      if (filter === undefined) {
        window.close();
      }
      const jsonStr = JSON.stringify(filter, mapReplacer, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      await browser.downloads.download({
        url,
        filename: filter?.name + ".json",
        saveAs: true,
        conflictAction: "uniquify",
      });
    });
  }

  async function handleClickRemove() {
    const userResponse = window.confirm("Are you sure you want to delete this filter?");

    if (userResponse) {
      try {
        await Storage.deleteFilterFromDatabase(filter.id);
        await refresh();
        await browser.runtime.sendMessage({
          type: "unregisterUserScript",
          scriptId: filter.id,
        } as UnegisterUserScriptMessage);
      } catch (error) {
        console.error(error);
      }
    }
  }

  return (
    <div data-id={filter.id} className="flex items-center justify-between p-4 border rounded-lg shadow-sm bg-white">
      <span className="text-lg font-medium">{filter.name}</span>

      <div className="flex gap-2">
        <button onClick={handleClickOptions} className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 transition">
          Options
        </button>

        <button
          onClick={handleClickExport}
          className="px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600 transition"
        >
          Export
        </button>

        <button
          onClick={handleClickRemove}
          className="px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600 transition"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
