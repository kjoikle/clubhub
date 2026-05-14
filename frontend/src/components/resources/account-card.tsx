/**
 * AccountCard component
 * Displays information for a single account, with options to edit and delete.
 * Handles local delete loading state for spinner feedback.
 */
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Mail, Loader2, Key, User } from "lucide-react";
import { Account, accountFields } from "@/types/resources";
import { EditDialog } from "../common/edit-dialog";
import { UseMutationResult } from "@tanstack/react-query";

interface AccountCardProps {
  account: Account;
  updateAccountMutation: UseMutationResult<any, Error, Account, unknown>;
  deleteAccountMutation: UseMutationResult<any, Error, string, unknown>;
}

/**
 * AccountCard React component
 * @param account - The account data
 * @param updateAccountMutation - React Query mutation for updating account
 * @param deleteAccountMutation - React Query mutation for deleting account
 */
export function AccountCard({
  account,
  updateAccountMutation,
  deleteAccountMutation,
}: AccountCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { mutate: deleteMutate } = deleteAccountMutation;

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    deleteMutate(account.id, {
      onSettled: () => setIsDeleting(false),
    });
  };

  return (
    <Card key={account.id} className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Key className="h-5 w-5 text-gray-400" />
              {account.platform}
            </CardTitle>
            {account.username && (
              <Badge className="bg-blue-100 text-blue-800 px-2 py-1 font-medium border border-transparent">
                <User className="h-3 w-3 inline-block mr-1" />
                {account.username}
              </Badge>
            )}
            {account.password_handler && (
              <Badge className="bg-purple-100 text-purple-800 px-2 py-1 font-medium border border-transparent">
                Handler: {account.password_handler}
              </Badge>
            )}
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditOpen(true);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeleteAccount()}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {account.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <a
                href={`mailto:${account.email}`}
                className="text-blue-600 hover:underline"
              >
                {account.email}
              </a>
            </div>
          )}
          {account.password && (
            <div className="flex items-center gap-2 text-sm">
              <Key className="h-4 w-4 text-muted-foreground" />
              <span className="text-gray-600">
                Password: {account.password}
              </span>
            </div>
          )}
        </div>
        {/* Edit Dialog */}
        <EditDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          fields={accountFields}
          initialData={account}
          mutation={updateAccountMutation}
          title="Edit Account"
          description="Update the account details below."
        />
      </CardContent>
    </Card>
  );
}
import React from "react";

export default AccountCard;
