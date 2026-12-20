import ProductImageUpload from "@/components/admin-view/image-upload";
import AdminProductTile from "@/components/admin-view/product-tile";
import CommonForm from "@/components/common/form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/components/ui/use-toast";
import { addProductFormElements } from "@/config";
import {
  addNewProduct,
  deleteProduct,
  editProduct,
  fetchAllProducts,
} from "@/store/admin/products-slice";
import {
  addCategory,
  deleteCategory,
  fetchCategories,
} from "@/store/common/category-slice";
import { Trash2 } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const initialFormData = {
  image: null,
  title: "",
  description: "",
  category: "",
  brand: "",
  price: "",
  salePrice: "",
  totalStock: "",
  averageReview: 0,
};

function AdminProducts() {
  const [openCreateProductsDialog, setOpenCreateProductsDialog] =
    useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const [openCategoriesSheet, setOpenCategoriesSheet] = useState(false);
  const [newCategoryLabel, setNewCategoryLabel] = useState("");

  const { productList } = useSelector((state) => state.adminProducts);
  const { categoryList } = useSelector((state) => state.commonCategories);
  const dispatch = useDispatch();
  const { toast } = useToast();

  const dynamicFormElements = useMemo(() => {
    const dbCategories =
      categoryList && categoryList.length > 0
        ? categoryList.map((cat) => ({ id: cat.slug, label: cat.label }))
        : null;

    if (!dbCategories) return addProductFormElements;

    return addProductFormElements.map((field) =>
      field.name === "category" ? { ...field, options: dbCategories } : field
    );
  }, [categoryList]);

  function onSubmit(event) {
    event.preventDefault();

    currentEditedId !== null
      ? dispatch(
          editProduct({
            id: currentEditedId,
            formData,
          })
        ).then((data) => {
          console.log(data, "edit");

          if (data?.payload?.success) {
            dispatch(fetchAllProducts());
            setFormData(initialFormData);
            setOpenCreateProductsDialog(false);
            setCurrentEditedId(null);
          }
        })
      : dispatch(
          addNewProduct({
            ...formData,
            image: uploadedImageUrl,
          })
        ).then((data) => {
          if (data?.payload?.success) {
            dispatch(fetchAllProducts());
            setOpenCreateProductsDialog(false);
            setImageFile(null);
            setFormData(initialFormData);
            toast({
              title: "Product add successfully",
            });
          }
        });
  }

  function handleDelete(getCurrentProductId) {
    dispatch(deleteProduct(getCurrentProductId)).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchAllProducts());
      }
    });
  }

  function isFormValid() {
    const hasImage =
      currentEditedId !== null ? true : Boolean(uploadedImageUrl);
    const requiredFieldsValid = Object.keys(formData)
      .filter(
        (currentKey) =>
          currentKey !== "averageReview" &&
          currentKey !== "image" &&
          currentKey !== "salePrice"
      )
      .map((key) => formData[key] !== "")
      .every((item) => item);
    return hasImage && requiredFieldsValid;
  }

  function handleAddCategory(e) {
    e.preventDefault();
    if (!newCategoryLabel.trim()) return;
    dispatch(addCategory({ label: newCategoryLabel.trim() })).then((res) => {
      if (res?.payload?.success) {
        setNewCategoryLabel("");
        dispatch(fetchCategories());
        toast({ title: "Category added to MongoDB" });
      } else {
        toast({
          title: res?.payload?.message || "Failed to add category",
          variant: "destructive",
        });
      }
    });
  }

  function handleDeleteCategory(id) {
    dispatch(deleteCategory(id)).then((res) => {
      if (res?.payload?.success) {
        dispatch(fetchCategories());
        toast({ title: "Category deleted" });
      }
    });
  }

  useEffect(() => {
    dispatch(fetchAllProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <Fragment>
      <div className="mb-5 flex w-full justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => setOpenCategoriesSheet(true)}
        >
          Manage Categories
        </Button>
        <Button onClick={() => setOpenCreateProductsDialog(true)}>
          Add New Product
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {productList && productList.length > 0
          ? productList.map((productItem) => (
              <AdminProductTile
                setFormData={setFormData}
                setOpenCreateProductsDialog={setOpenCreateProductsDialog}
                setCurrentEditedId={setCurrentEditedId}
                product={productItem}
                handleDelete={handleDelete}
              />
            ))
          : null}
      </div>
      <Sheet
        open={openCreateProductsDialog}
        onOpenChange={() => {
          setOpenCreateProductsDialog(false);
          setCurrentEditedId(null);
          setFormData(initialFormData);
        }}
      >
        <SheetContent side="right" className="overflow-auto">
          <SheetHeader>
            <SheetTitle>
              {currentEditedId !== null ? "Edit Product" : "Add New Product"}
            </SheetTitle>
          </SheetHeader>
          <ProductImageUpload
            imageFile={imageFile}
            setImageFile={setImageFile}
            uploadedImageUrl={uploadedImageUrl}
            setUploadedImageUrl={setUploadedImageUrl}
            setImageLoadingState={setImageLoadingState}
            imageLoadingState={imageLoadingState}
            isEditMode={currentEditedId !== null}
          />
          {currentEditedId === null && (
            <div className="mt-3 space-y-1.5">
              <Label htmlFor="image-url-input" className="text-sm font-medium">
                Or paste image URL
              </Label>
              <Input
                id="image-url-input"
                type="url"
                placeholder="https://example.com/product.jpg"
                value={uploadedImageUrl}
                onChange={(e) => setUploadedImageUrl(e.target.value)}
              />
            </div>
          )}
          <div className="py-6">
            <CommonForm
              onSubmit={onSubmit}
              formData={formData}
              setFormData={setFormData}
              buttonText={currentEditedId !== null ? "Edit" : "Add"}
              formControls={dynamicFormElements}
              isBtnDisabled={!isFormValid()}
            />
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={openCategoriesSheet} onOpenChange={setOpenCategoriesSheet}>
        <SheetContent side="right" className="overflow-auto">
          <SheetHeader>
            <SheetTitle>Manage Categories (MongoDB)</SheetTitle>
          </SheetHeader>
          <form onSubmit={handleAddCategory} className="mt-4 flex gap-2">
            <Input
              placeholder="e.g. Shoes"
              value={newCategoryLabel}
              onChange={(e) => setNewCategoryLabel(e.target.value)}
            />
            <Button type="submit">Add</Button>
          </form>
          <div className="mt-5 space-y-2">
            {(categoryList || []).map((cat) => (
              <div
                key={cat._id}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">{cat.label}</span>
                  <Badge variant="secondary">{cat.slug}</Badge>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteCategory(cat._id)}
                  aria-label={`Delete ${cat.label}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </Fragment>
  );
}

export default AdminProducts;
