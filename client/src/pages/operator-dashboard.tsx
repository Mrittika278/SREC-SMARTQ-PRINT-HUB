import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { 
  Clock, 
  CheckCircle, 
  Settings,
  IndianRupee,
  User,
  FileText,
  Palette,
  RefreshCw,
  Play,
  Check,
  Eye,
  Lock,
  Hourglass,
  Cog
} from "lucide-react";

interface OrderWithUser {
  id: string;
  fileName: string;
  location: string;
  pages: number;
  totalAmount: string;
  status: string;
  priority: string;
  isConfidential: string;
  createdAt: string;
  printOptions: any;
  user: {
    id: string;
    name: string;
    role: string;
  };
}

interface Rate {
  location: string;
  bwRate: string;
  colorRate: string;
  bindingRate: string;
  posterRate: string;
}

export default function OperatorDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location] = useLocation();
  const [editingRates, setEditingRates] = useState(false);
  const [rateData, setRateData] = useState<Rate | null>(null);

  // Determine operator location based on user role and route
  const operatorLocation = user?.role === 'library_operator' ? 'library' : 'foodcourt';
  const locationName = operatorLocation === 'library' ? 'Library' : 'Food Court';

  const { data: orders = [], isLoading: ordersLoading, refetch: refetchOrders } = useQuery<OrderWithUser[]>({
    queryKey: ["/api/orders/location", operatorLocation],
  });

  const { data: rates, isLoading: ratesLoading } = useQuery<Rate>({
    queryKey: ["/api/rates", operatorLocation],
  });

  // Update rateData when rates change
  useEffect(() => {
    if (rates) {
      setRateData(rates);
    }
  }, [rates]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      return apiRequest("PATCH", `/api/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders/location", operatorLocation] });
      toast({
        title: "Order updated",
        description: "Order status has been updated successfully."
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update order status.",
        variant: "destructive"
      });
    }
  });

  const updateRatesMutation = useMutation({
    mutationFn: async (rateUpdates: Partial<Rate>) => {
      return apiRequest("PATCH", `/api/rates/${operatorLocation}`, rateUpdates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rates", operatorLocation] });
      setEditingRates(false);
      toast({
        title: "Rates updated",
        description: "Printing rates have been updated successfully."
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update rates.",
        variant: "destructive"
      });
    }
  });

  const stats = {
    pending: orders.filter(o => o.status === 'pending').length,
    inProgress: orders.filter(o => o.status === 'in_progress').length,
    completedToday: orders.filter(o => o.status === 'completed').length,
    dailyRevenue: orders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + parseFloat(o.totalAmount || '0'), 0),
  };

  const dailySummary = {
    bwPages: orders
      .filter(o => o.status === 'completed' && o.printOptions?.color === 'bw')
      .reduce((sum, o) => sum + o.pages, 0),
    colorPages: orders
      .filter(o => o.status === 'completed' && o.printOptions?.color === 'color')
      .reduce((sum, o) => sum + o.pages, 0),
    bindings: orders
      .filter(o => o.status === 'completed' && o.printOptions?.binding)
      .length,
    posters: orders
      .filter(o => o.status === 'completed' && o.printOptions?.paperSize === 'a3')
      .length,
  };

  const handleStartPrinting = (orderId: string) => {
    updateStatusMutation.mutate({ orderId, status: 'in_progress' });
  };

  const handleMarkComplete = (orderId: string) => {
    updateStatusMutation.mutate({ orderId, status: 'completed' });
  };

  const handleSaveRates = () => {
    if (rateData) {
      updateRatesMutation.mutate({
        bwRate: rateData.bwRate,
        colorRate: rateData.colorRate,
        bindingRate: rateData.bindingRate,
        posterRate: rateData.posterRate,
      });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-blue-100 text-blue-800';
      case 'low':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {locationName} Print Station
          </h1>
          <p className="text-muted-foreground">
            Manage print orders and track daily revenue.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Hourglass className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-pending">
                    {stats.pending}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Cog className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-in-progress">
                    {stats.inProgress}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Completed Today</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-completed-today">
                    {stats.completedToday}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <IndianRupee className="h-6 w-6 text-emerald-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Today's Revenue</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-daily-revenue">
                    ₹{stats.dailyRevenue.toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Print Queue */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Current Print Queue</CardTitle>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => refetchOrders()}
                    disabled={ordersLoading}
                    data-testid="button-refresh-queue"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse p-6 border border-border rounded-lg">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No orders in queue</p>
                    <p className="text-sm text-muted-foreground">Orders will appear here when users submit print requests</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div 
                        key={order.id} 
                        className="p-6 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                        data-testid={`order-${order.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <Badge className={`text-xs ${getPriorityColor(order.priority)}`}>
                                {order.priority.charAt(0).toUpperCase() + order.priority.slice(1)} Priority
                              </Badge>
                              <span className="text-sm text-muted-foreground">Order #{order.id.slice(-8)}</span>
                              {order.status === 'in_progress' && (
                                <Badge className={getStatusColor(order.status)}>
                                  <Settings className="h-3 w-3 mr-1" />
                                  In Progress
                                </Badge>
                              )}
                            </div>
                            
                            <h4 className="text-lg font-medium text-foreground mb-1">{order.fileName}</h4>
                            <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-3">
                              <div>
                                <User className="h-4 w-4 inline mr-1" />
                                {order.user.name} ({order.user.role.replace('_', ' ')})
                              </div>
                              <div>
                                <FileText className="h-4 w-4 inline mr-1" />
                                {order.pages} pages
                              </div>
                              <div>
                                <Palette className="h-4 w-4 inline mr-1" />
                                {order.printOptions?.color === 'bw' ? 'B&W' : 'Color'}, {order.printOptions?.orientation || 'Portrait'}
                              </div>
                              <div>
                                <Clock className="h-4 w-4 inline mr-1" />
                                {order.status === 'in_progress' ? 'Started' : 'Ordered'}: {formatTime(order.createdAt)}
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              {order.status === 'pending' && (
                                <Button 
                                  size="sm" 
                                  className="bg-yellow-500 hover:bg-yellow-600"
                                  onClick={() => handleStartPrinting(order.id)}
                                  disabled={updateStatusMutation.isPending}
                                  data-testid={`button-start-${order.id}`}
                                >
                                  <Play className="h-4 w-4 mr-1" />
                                  Start Printing
                                </Button>
                              )}
                              
                              {order.status === 'in_progress' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    className="bg-green-500 hover:bg-green-600"
                                    onClick={() => handleMarkComplete(order.id)}
                                    disabled={updateStatusMutation.isPending}
                                    data-testid={`button-complete-${order.id}`}
                                  >
                                    <Check className="h-4 w-4 mr-1" />
                                    Mark Complete
                                  </Button>
                                  <div className="flex items-center">
                                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                                    </div>
                                    <span className="text-sm text-muted-foreground">75%</span>
                                  </div>
                                </>
                              )}
                              
                              <Button variant="outline" size="sm" data-testid={`button-preview-${order.id}`}>
                                <Eye className="h-4 w-4 mr-1" />
                                Preview
                              </Button>
                              
                              {order.isConfidential === 'true' && (
                                <Badge className="bg-orange-100 text-orange-800 text-xs">
                                  <Lock className="h-3 w-3 mr-1" />
                                  Confidential
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-lg font-semibold text-foreground">₹{order.totalAmount}</div>
                            <div className="text-sm text-green-600">Paid</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Rate Management */}
            <Card>
              <CardHeader>
                <CardTitle>Current Rates</CardTitle>
              </CardHeader>
              <CardContent>
                {ratesLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-muted rounded w-full"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {editingRates && rateData ? (
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor="bw-rate" className="text-sm text-muted-foreground">B&W per page</Label>
                          <Input
                            id="bw-rate"
                            type="number"
                            step="0.01"
                            value={rateData.bwRate}
                            onChange={(e) => setRateData({ ...rateData, bwRate: e.target.value })}
                            data-testid="input-bw-rate"
                          />
                        </div>
                        <div>
                          <Label htmlFor="color-rate" className="text-sm text-muted-foreground">Color per page</Label>
                          <Input
                            id="color-rate"
                            type="number"
                            step="0.01"
                            value={rateData.colorRate}
                            onChange={(e) => setRateData({ ...rateData, colorRate: e.target.value })}
                            data-testid="input-color-rate"
                          />
                        </div>
                        <div>
                          <Label htmlFor="binding-rate" className="text-sm text-muted-foreground">Binding</Label>
                          <Input
                            id="binding-rate"
                            type="number"
                            step="0.01"
                            value={rateData.bindingRate}
                            onChange={(e) => setRateData({ ...rateData, bindingRate: e.target.value })}
                            data-testid="input-binding-rate"
                          />
                        </div>
                        <div>
                          <Label htmlFor="poster-rate" className="text-sm text-muted-foreground">Poster (A3)</Label>
                          <Input
                            id="poster-rate"
                            type="number"
                            step="0.01"
                            value={rateData.posterRate}
                            onChange={(e) => setRateData({ ...rateData, posterRate: e.target.value })}
                            data-testid="input-poster-rate"
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            onClick={handleSaveRates}
                            disabled={updateRatesMutation.isPending}
                            data-testid="button-save-rates"
                          >
                            Save
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => setEditingRates(false)}
                            data-testid="button-cancel-rates"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : rates ? (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">B&W per page</span>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">₹{(rates as any)?.bwRate || '0.00'}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Color per page</span>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">₹{(rates as any)?.colorRate || '0.00'}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Binding</span>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">₹{(rates as any)?.bindingRate || '0.00'}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Poster (A3)</span>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">₹{(rates as any)?.posterRate || '0.00'}</span>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full mt-2"
                          onClick={() => setEditingRates(true)}
                          data-testid="button-edit-rates"
                        >
                          Edit Rates
                        </Button>
                      </>
                    ) : null}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Daily Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">B&W Pages</span>
                    <span className="font-medium" data-testid="summary-bw-pages">
                      {dailySummary.bwPages} pages
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Color Pages</span>
                    <span className="font-medium" data-testid="summary-color-pages">
                      {dailySummary.colorPages} pages
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Bindings</span>
                    <span className="font-medium" data-testid="summary-bindings">
                      {dailySummary.bindings} orders
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Posters</span>
                    <span className="font-medium" data-testid="summary-posters">
                      {dailySummary.posters} orders
                    </span>
                  </div>
                  <hr className="border-border" />
                  <div className="flex justify-between font-semibold">
                    <span>Total Revenue</span>
                    <span className="text-primary" data-testid="summary-total-revenue">
                      ₹{stats.dailyRevenue.toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
