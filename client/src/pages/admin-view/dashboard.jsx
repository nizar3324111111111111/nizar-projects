import ProductImageUpload from "@/components/admin-view/image-upload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchSalesAnalytics } from "@/store/admin/users-slice";
import { addFeatureImage, getFeatureImages } from "@/store/common-slice";
import {
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

function AdminDashboard() {
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const dispatch = useDispatch();
  const { featureImageList } = useSelector((state) => state.commonFeature);
  const { analytics } = useSelector((state) => state.adminUsers);

  function handleUploadFeatureImage() {
    if (!uploadedImageUrl) return;
    dispatch(addFeatureImage(uploadedImageUrl)).then((data) => {
      if (data?.payload?.success) {
        dispatch(getFeatureImages());
        setImageFile(null);
        setUploadedImageUrl("");
      }
    });
  }

  useEffect(() => {
    dispatch(getFeatureImages());
    dispatch(fetchSalesAnalytics());
  }, [dispatch]);

  const kpis = [
    {
      label: "Total Revenue",
      value: `₹${Number(analytics?.totalRevenue || 0).toLocaleString("en-IN")}`,
      sub: `${analytics?.paidOrdersCount || 0} paid orders`,
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: analytics?.totalOrders ?? 0,
      sub: `${analytics?.statusCounts?.pending || 0} pending`,
      icon: ShoppingBag,
    },
    {
      label: "Customers",
      value: analytics?.totalCustomers ?? 0,
      sub: `${analytics?.totalUsers ?? 0} total accounts`,
      icon: Users,
    },
    {
      label: "Products",
      value: analytics?.totalProducts ?? 0,
      sub: `${analytics?.totalCategories ?? 0} categories`,
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Dashboard &amp; Sales Analytics
        </h1>
        <p className="text-sm text-muted-foreground">
          Live store metrics from MongoDB Atlas and homepage banner management.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => (
          <Card key={item.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
              <item.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{item.value}</div>
              <p className="text-xs text-muted-foreground">{item.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.recentOrders?.length ? (
              <div className="space-y-3">
                {analytics.recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex items-center justify-between border-b pb-2 text-sm last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">
                        #{String(order._id).slice(-6).toUpperCase()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.cartItems?.length || 0} item(s) •{" "}
                        {order.paymentStatus}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{order.orderStatus}</Badge>
                      <span className="font-semibold">
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No orders placed yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Low Stock Alerts (≤ 5)</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {analytics?.lowStockProducts?.length ? (
              <div className="space-y-3">
                {analytics.lowStockProducts.map((product) => (
                  <div
                    key={product._id}
                    className="flex items-center justify-between border-b pb-2 text-sm last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">{product.title}</p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {product.category}
                      </p>
                    </div>
                    <Badge
                      variant={
                        product.totalStock === 0 ? "destructive" : "secondary"
                      }
                    >
                      {product.totalStock} left
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                All products have healthy stock levels.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Homepage Feature Banners</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductImageUpload
            imageFile={imageFile}
            setImageFile={setImageFile}
            uploadedImageUrl={uploadedImageUrl}
            setUploadedImageUrl={setUploadedImageUrl}
            setImageLoadingState={setImageLoadingState}
            imageLoadingState={imageLoadingState}
            isCustomStyling={true}
          />
          <Button
            onClick={handleUploadFeatureImage}
            disabled={!uploadedImageUrl || imageLoadingState}
            className="mt-5 w-full"
          >
            Upload Banner
          </Button>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {featureImageList && featureImageList.length > 0
              ? featureImageList.map((featureImgItem) => (
                  <div key={featureImgItem._id} className="relative">
                    <img
                      src={featureImgItem.image}
                      alt="Featured banner"
                      className="h-[220px] w-full rounded-lg object-cover"
                    />
                  </div>
                ))
              : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default AdminDashboard;
