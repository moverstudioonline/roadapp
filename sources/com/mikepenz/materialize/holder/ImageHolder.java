package com.mikepenz.materialize.holder;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.PorterDuff;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.widget.ImageView;
import androidx.core.content.ContextCompat;
import com.mikepenz.materialize.drawable.PressedEffectStateListDrawable;
import com.mikepenz.materialize.util.UIUtils;
import java.io.FileNotFoundException;

/* JADX INFO: loaded from: classes2.dex */
public class ImageHolder {
    private Bitmap mBitmap;
    private Drawable mIcon;
    private int mIconRes;
    private Uri mUri;

    public ImageHolder(String str) {
        this.mIconRes = -1;
        this.mUri = Uri.parse(str);
    }

    public ImageHolder(Uri uri) {
        this.mIconRes = -1;
        this.mUri = uri;
    }

    public ImageHolder(Drawable drawable) {
        this.mIconRes = -1;
        this.mIcon = drawable;
    }

    public ImageHolder(Bitmap bitmap) {
        this.mIconRes = -1;
        this.mBitmap = bitmap;
    }

    public ImageHolder(int i) {
        this.mIconRes = i;
    }

    public Uri getUri() {
        return this.mUri;
    }

    public void setUri(Uri uri) {
        this.mUri = uri;
    }

    public Drawable getIcon() {
        return this.mIcon;
    }

    public void setIcon(Drawable drawable) {
        this.mIcon = drawable;
    }

    public Bitmap getBitmap() {
        return this.mBitmap;
    }

    public void setBitmap(Bitmap bitmap) {
        this.mBitmap = bitmap;
    }

    public int getIconRes() {
        return this.mIconRes;
    }

    public void setIconRes(int i) {
        this.mIconRes = i;
    }

    public boolean applyTo(ImageView imageView) {
        return applyTo(imageView, (String) null);
    }

    public boolean applyTo(ImageView imageView, String str) {
        Uri uri = this.mUri;
        if (uri != null) {
            imageView.setImageURI(uri);
            return true;
        }
        Drawable drawable = this.mIcon;
        if (drawable != null) {
            imageView.setImageDrawable(drawable);
            return true;
        }
        Bitmap bitmap = this.mBitmap;
        if (bitmap != null) {
            imageView.setImageBitmap(bitmap);
            return true;
        }
        int i = this.mIconRes;
        if (i != -1) {
            imageView.setImageResource(i);
            return true;
        }
        imageView.setImageBitmap(null);
        return false;
    }

    public Drawable decideIcon(Context context, int i, boolean z) {
        Drawable drawableCreateFromStream = this.mIcon;
        int i2 = this.mIconRes;
        if (i2 != -1) {
            drawableCreateFromStream = ContextCompat.getDrawable(context, i2);
        } else if (this.mUri != null) {
            try {
                drawableCreateFromStream = Drawable.createFromStream(context.getContentResolver().openInputStream(this.mUri), this.mUri.toString());
            } catch (FileNotFoundException unused) {
            }
        }
        if (drawableCreateFromStream == null || !z) {
            return drawableCreateFromStream;
        }
        Drawable drawableMutate = drawableCreateFromStream.mutate();
        drawableMutate.setColorFilter(i, PorterDuff.Mode.SRC_IN);
        return drawableMutate;
    }

    public static boolean applyTo(ImageHolder imageHolder, ImageView imageView) {
        return applyTo(imageHolder, imageView, null);
    }

    public static boolean applyTo(ImageHolder imageHolder, ImageView imageView, String str) {
        if (imageHolder == null || imageView == null) {
            return false;
        }
        return imageHolder.applyTo(imageView, str);
    }

    public static void applyToOrSetInvisible(ImageHolder imageHolder, ImageView imageView) {
        applyToOrSetInvisible(imageHolder, imageView, null);
    }

    public static void applyToOrSetInvisible(ImageHolder imageHolder, ImageView imageView, String str) {
        boolean zApplyTo = applyTo(imageHolder, imageView, str);
        if (imageView != null) {
            if (zApplyTo) {
                imageView.setVisibility(0);
            } else {
                imageView.setVisibility(4);
            }
        }
    }

    public static void applyToOrSetGone(ImageHolder imageHolder, ImageView imageView) {
        applyToOrSetGone(imageHolder, imageView, null);
    }

    public static void applyToOrSetGone(ImageHolder imageHolder, ImageView imageView, String str) {
        boolean zApplyTo = applyTo(imageHolder, imageView, str);
        if (imageView != null) {
            if (zApplyTo) {
                imageView.setVisibility(0);
            } else {
                imageView.setVisibility(8);
            }
        }
    }

    public static Drawable decideIcon(ImageHolder imageHolder, Context context, int i, boolean z) {
        if (imageHolder == null) {
            return null;
        }
        return imageHolder.decideIcon(context, i, z);
    }

    public static void applyDecidedIconOrSetGone(ImageHolder imageHolder, ImageView imageView, int i, boolean z) {
        if (imageHolder == null || imageView == null) {
            if (imageView != null) {
                imageView.setVisibility(8);
                return;
            }
            return;
        }
        Drawable drawableDecideIcon = decideIcon(imageHolder, imageView.getContext(), i, z);
        if (drawableDecideIcon != null) {
            imageView.setImageDrawable(drawableDecideIcon);
            imageView.setVisibility(0);
        } else if (imageHolder.getBitmap() != null) {
            imageView.setImageBitmap(imageHolder.getBitmap());
            imageView.setVisibility(0);
        } else {
            imageView.setVisibility(8);
        }
    }

    public static void applyMultiIconTo(Drawable drawable, int i, Drawable drawable2, int i2, boolean z, ImageView imageView) {
        if (drawable != null) {
            if (drawable2 != null) {
                if (z) {
                    imageView.setImageDrawable(new PressedEffectStateListDrawable(drawable, drawable2, i, i2));
                } else {
                    imageView.setImageDrawable(UIUtils.getIconStateList(drawable, drawable2));
                }
            } else if (z) {
                imageView.setImageDrawable(new PressedEffectStateListDrawable(drawable, i, i2));
            } else {
                imageView.setImageDrawable(drawable);
            }
            imageView.setVisibility(0);
            return;
        }
        imageView.setVisibility(8);
    }
}
