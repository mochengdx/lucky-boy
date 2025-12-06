import classnames from "classnames";
import styles from "./skeleton.module.less";

// --- 5. 商城骨架组件 ---
const ShopSkeleton = () => {
  return (
    <div className={classnames(styles["sk-page"], styles["sk-shop-page"])}>
      <div className={styles["sk-shop-header"]}>
        <div style={{ flex: 1 }}>
          <div
            className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-sm"])}
            style={{ width: 120, height: 40, backgroundColor: "#8d7f70" }}
          ></div>
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 80 }}></div>
        </div>
        <div
          className={classnames(styles["sk-bone"], styles["sk-text"])}
          style={{ width: 70, height: 24, borderRadius: 12, backgroundColor: "#ddd" }}
        ></div>
      </div>

      <div className={styles["sk-scroll-content"]}>
        {/* Banner */}
        <div
          className={classnames(styles["sk-bone"], styles["sk-rect"], styles["sk-mb-lg"])}
          style={{ height: 100, borderRadius: 12, backgroundColor: "#dcd3ca" }}
        ></div>

        {/* 栏目标题 */}
        <div
          className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-md"])}
          style={{ width: 140, height: 20 }}
        ></div>

        {/* 双列商品 Grid */}
        <div className={styles["sk-shop-grid"]}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={styles["sk-shop-item"]}>
              {/* 商品图 */}
              <div
                className={classnames(styles["sk-bone"], styles["sk-rect"], styles["sk-mb-sm"])}
                style={{ height: 120 }}
              ></div>
              {/* 标签 */}
              <div
                className={classnames(styles["sk-bone"], styles["sk-text"])}
                style={{ width: 50, height: 14, marginBottom: 6, backgroundColor: "#e0d8cf" }}
              ></div>
              {/* 标题 */}
              <div
                className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-md"])}
                style={{ width: "90%" }}
              ></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShopSkeleton;
