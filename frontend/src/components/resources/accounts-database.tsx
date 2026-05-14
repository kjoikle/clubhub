/**
 * AccountsDatabase component
 * Displays a directory of accounts for a club, with options to create, edit, and delete accounts.
 * Uses React Query for data fetching and mutation.
 * Handles loading, error, and empty states.
 */
"use client";

import React, { useState, useMemo } from "react";
import { Account, accountFields } from "@/types/resources";
import { useParams } from "next/navigation";
import LoadingSection from "../common/loading-section";
import { Contact } from "lucide-react";
import ErrorSection from "../common/error-section";
import { EditDialog } from "../common/edit-dialog";
import { Button } from "../ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AccountCard } from "./account-card";
import {
  SearchFilterSort,
  processItems,
  SortDirection,
} from "../common/search-filter-sort";

/**
 * Fetches accounts for a given club from the API.
 * @param club_id - The club ID
 */
export const fetchAccounts = async (club_id: string) => {
  const res = await fetch(`/api/clubs/${club_id}/resources/accounts`);
  if (!res.ok) throw new Error("Failed to fetch accounts");
  return res.json();
};

/**
 * Creates a new account for a club via the API.
 * @param club_id - The club ID
 * @param newAccount - The account data
 */
export const createAccount = async ({
  club_id,
  newAccount,
}: {
  club_id: string;
  newAccount: Account;
}) => {
  const res = await fetch(`/api/clubs/${club_id}/resources/accounts/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newAccount),
  });
  if (!res.ok) throw new Error("Failed to create account");
  return res.json();
};

/**
 * Updates an existing account for a club via the API.
 * @param club_id - The club ID
 * @param updatedAccount - The updated account data
 */
export const updateAccount = async ({
  club_id,
  updatedAccount,
}: {
  club_id: string;
  updatedAccount: Account;
}) => {
  const response = await fetch(
    `/api/clubs/${club_id}/resources/accounts/${updatedAccount.id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedAccount),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update account");
  }
  return response.json();
};

/**
 * Deletes an account for a club via the API.
 * @param club_id - The club ID
 * @param account_id - The account ID
 */
export const deleteAccount = async ({
  club_id,
  account_id,
}: {
  club_id: string;
  account_id: string;
}) => {
  const response = await fetch(
    `/api/clubs/${club_id}/resources/accounts/${account_id}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete account");
  }

  return response.json();
};

/**
 * AccountsDatabase React component
 * Renders the accounts database UI, including accounts cards and create dialog.
 */
const AccountsDatabase = () => {
  const [createAccountDialogOpen, setCreateAccountDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const params = useParams();
  const club_id = params.club_id as string;

  // Search, filter, and sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("platform");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Sort options for accounts
  const sortOptions = [
    { value: "platform", label: "Platform" },
    { value: "username", label: "Username" },
    { value: "password_handler", label: "Handler" },
  ];

  const accountsQueryKey = ["accounts", club_id];

  const {
    data: accounts = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: accountsQueryKey,
    queryFn: () => fetchAccounts(club_id),
  });

  const createAccountMutation = useMutation({
    mutationFn: (newAccount: Account) => createAccount({ club_id, newAccount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accountsQueryKey });
    },
  });

  const updateAccountMutation = useMutation({
    mutationFn: (updatedAccount: Account) =>
      updateAccount({ club_id, updatedAccount }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: accountsQueryKey }),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: (account_id: string) => deleteAccount({ club_id, account_id }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: accountsQueryKey }),
  });

  // Process accounts with search, filter, and sort
  const processedAccounts = useMemo(() => {
    return processItems({
      items: accounts,
      searchQuery,
      searchFields: ["platform", "username", "email", "password_handler"],
      selectedFilters,
      filterField: "platform",
      sortField: sortBy as keyof Account,
      sortDirection,
    });
  }, [accounts, searchQuery, selectedFilters, sortBy, sortDirection]);

  // Get unique platforms for filter options
  const filterOptions = useMemo(() => {
    const platforms = new Set<string>();
    accounts.forEach((account: Account) => {
      if (account.platform) platforms.add(account.platform);
    });
    return Array.from(platforms)
      .sort()
      .map((platform) => ({ value: platform, label: platform }));
  }, [accounts]);

  // Loading state
  if (isLoading) {
    return <LoadingSection loadingItem="accounts" />;
  }

  // Error state
  if (error) {
    return (
      <ErrorSection
        error={error.message || "Failed to load accounts."}
        section_name="Accounts"
        image_component={
          <Contact className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        }
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold">Accounts Database</h2>
        <Button
          onClick={() => setCreateAccountDialogOpen(true)}
          className="text-xs px-3 py-1 rounded shadow-sm h-7 min-w-[80px] focus:ring-2 focus:ring-black"
        >
          Create Account
        </Button>
      </div>

      {/* Search, Filter, Sort */}
      <SearchFilterSort
        searchPlaceholder="Search accounts by platform, username, email..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        filterOptions={filterOptions}
        selectedFilters={selectedFilters}
        onFilterChange={setSelectedFilters}
        filterLabel="Platform"
        sortOptions={sortOptions}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortDirection={sortDirection}
        onSortDirectionChange={setSortDirection}
        className="mb-4"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-2">
        {processedAccounts && processedAccounts.length > 0 ? (
          processedAccounts.map((account: Account) => (
            <AccountCard
              key={account.id}
              account={account}
              updateAccountMutation={updateAccountMutation}
              deleteAccountMutation={deleteAccountMutation}
            />
          ))
        ) : (
          <p className="col-span-full text-gray-500">
            {accounts.length === 0
              ? "No accounts found."
              : "No accounts match your search criteria."}
          </p>
        )}
        <EditDialog
          open={createAccountDialogOpen}
          onOpenChange={setCreateAccountDialogOpen}
          fields={accountFields}
          initialData={null}
          mutation={createAccountMutation}
          title="Create Account"
          description="Enter the account details below."
        />
      </div>
    </div>
  );
};

export default AccountsDatabase;
