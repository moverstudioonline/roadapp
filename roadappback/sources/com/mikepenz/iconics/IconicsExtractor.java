package com.mikepenz.iconics;

import kotlin.Metadata;

/* JADX INFO: compiled from: IconicsExtractor.kt */
/* JADX INFO: loaded from: classes2.dex */
@Metadata(bv = {1, 0, 3}, d1 = {"\u0000\f\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0002\b`\u0018\u0000 \u00022\u00020\u0001:\u0001\u0002¨\u0006\u0003"}, d2 = {"Lcom/mikepenz/iconics/IconicsExtractor;", "", "Companion", "iconics-core"}, k = 1, mv = {1, 1, 15})
public interface IconicsExtractor {

    /* JADX INFO: renamed from: Companion, reason: from kotlin metadata */
    public static final Companion INSTANCE = Companion.$$INSTANCE;
    public static final int DEF_COLOR = Integer.MIN_VALUE;
    public static final int DEF_RESOURCE = -1;

    /* JADX INFO: compiled from: IconicsExtractor.kt */
    @Metadata(bv = {1, 0, 3}, d1 = {"\u0000\u001c\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0002\n\u0002\u0010\b\n\u0002\b\u0002\n\u0002\u0010\u0004\n\u0002\b\u0003\b\u0086\u0003\u0018\u00002\u00020\u0001B\u0007\b\u0002¢\u0006\u0002\u0010\u0002R\u000e\u0010\u0003\u001a\u00020\u0004X\u0086T¢\u0006\u0002\n\u0000R\u000e\u0010\u0005\u001a\u00020\u0004X\u0086T¢\u0006\u0002\n\u0000R\u0014\u0010\u0006\u001a\u00020\u0007X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\b\u0010\t¨\u0006\n"}, d2 = {"Lcom/mikepenz/iconics/IconicsExtractor$Companion;", "", "()V", "DEF_COLOR", "", "DEF_RESOURCE", "DEF_SIZE", "", "getDEF_SIZE", "()Ljava/lang/Number;", "iconics-core"}, k = 1, mv = {1, 1, 15})
    public static final class Companion {
        public static final int DEF_COLOR = Integer.MIN_VALUE;
        public static final int DEF_RESOURCE = -1;
        static final /* synthetic */ Companion $$INSTANCE = new Companion();
        private static final Number DEF_SIZE = (Number) (-1);

        private Companion() {
        }

        public final Number getDEF_SIZE() {
            return DEF_SIZE;
        }
    }
}
