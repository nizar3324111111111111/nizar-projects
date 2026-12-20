import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import {
  deleteUserAccount,
  fetchAllUsers,
  updateUserRole,
} from "@/store/admin/users-slice";
import { Search, Shield, Trash2, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

function AdminCustomers() {
  const dispatch = useDispatch();
  const { userList, isLoading } = useSelector((state) => state.adminUsers);
  const { user: currentUser } = useSelector((state) => state.auth);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  const filteredUsers = (userList || []).filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.userName?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.role?.toLowerCase().includes(q)
    );
  });

  function handleToggleRole(targetUser) {
    const nextRole = targetUser.role === "admin" ? "user" : "admin";
    dispatch(updateUserRole({ id: targetUser._id, role: nextRole })).then(
      (res) => {
        if (res?.payload?.success) {
          toast({ title: `Updated ${targetUser.userName} to ${nextRole}` });
          dispatch(fetchAllUsers());
        } else {
          toast({
            title: res?.payload?.message || "Unable to update role",
            variant: "destructive",
          });
        }
      }
    );
  }

  function handleDeleteUser(targetUser) {
    dispatch(deleteUserAccount(targetUser._id)).then((res) => {
      if (res?.payload?.success) {
        toast({ title: `Deleted account ${targetUser.email}` });
        dispatch(fetchAllUsers());
      } else {
        toast({
          title: res?.payload?.message || "Unable to delete user",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Customer Management
          </h1>
          <p className="text-sm text-muted-foreground">
            View registered users, order counts, spend totals, and manage roles.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, or role..."
            className="pl-9"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Registered Accounts ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading users...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No matching accounts found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((account) => {
                  const isSelf = String(account._id) === String(currentUser?.id);
                  return (
                    <TableRow key={account._id}>
                      <TableCell className="font-medium">
                        {account.userName}
                        {isSelf && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            (You)
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{account.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            account.role === "admin" ? "default" : "secondary"
                          }
                          className="gap-1 capitalize"
                        >
                          {account.role === "admin" ? (
                            <Shield className="h-3 w-3" />
                          ) : (
                            <User className="h-3 w-3" />
                          )}
                          {account.role}
                        </Badge>
                      </TableCell>
                      <TableCell>{account.orderCount || 0}</TableCell>
                      <TableCell>
                        ₹{Number(account.totalSpent || 0).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => handleToggleRole(account)}
                          >
                            {account.role === "admin"
                              ? "Set User"
                              : "Make Admin"}
                          </Button>
                          <Button
                            variant="destructive"
                            size="icon"
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(account)}
                            aria-label={`Delete ${account.userName}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default AdminCustomers;

