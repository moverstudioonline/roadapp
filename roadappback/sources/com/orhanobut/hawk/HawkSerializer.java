package com.orhanobut.hawk;

/* JADX INFO: loaded from: classes2.dex */
class HawkSerializer implements Serializer {
    private static final char DELIMITER = '@';
    private static final String INFO_DELIMITER = "#";
    private static final char NEW_VERSION = 'V';
    private final LogInterceptor logInterceptor;

    HawkSerializer(LogInterceptor logInterceptor) {
        this.logInterceptor = logInterceptor;
    }

    /* JADX WARN: Removed duplicated region for block: B:16:0x0074  */
    /* JADX WARN: Removed duplicated region for block: B:25:0x00a6  */
    @Override // com.orhanobut.hawk.Serializer
    /*
        Code decompiled incorrectly, please refer to instructions dump.
        To view partially-correct code enable 'Show inconsistent code' option in preferences
    */
    public <T> java.lang.String serialize(java.lang.String r5, T r6) {
        /*
            Method dump skipped, instruction units count: 215
            To view this dump change 'Code comments level' option to 'DEBUG'
        */
        throw new UnsupportedOperationException("Method not decompiled: com.orhanobut.hawk.HawkSerializer.serialize(java.lang.String, java.lang.Object):java.lang.String");
    }

    @Override // com.orhanobut.hawk.Serializer
    public DataInfo deserialize(String str) {
        Class<?> cls;
        String[] strArrSplit = str.split(INFO_DELIMITER);
        char cCharAt = strArrSplit[2].charAt(0);
        String str2 = strArrSplit[0];
        Class<?> cls2 = null;
        if (str2 == null || str2.length() == 0) {
            cls = null;
        } else {
            try {
                cls = Class.forName(str2);
            } catch (ClassNotFoundException e) {
                this.logInterceptor.onLog("HawkSerializer -> " + e.getMessage());
                cls = null;
            }
        }
        String str3 = strArrSplit[1];
        if (str3 != null && str3.length() != 0) {
            try {
                cls2 = Class.forName(str3);
            } catch (ClassNotFoundException e2) {
                this.logInterceptor.onLog("HawkSerializer -> " + e2.getMessage());
            }
        }
        return new DataInfo(cCharAt, getCipherText(strArrSplit[strArrSplit.length - 1]), cls, cls2);
    }

    private String getCipherText(String str) {
        int iIndexOf = str.indexOf(64);
        if (iIndexOf == -1) {
            throw new IllegalArgumentException("Text should contain delimiter");
        }
        return str.substring(iIndexOf + 1);
    }
}
