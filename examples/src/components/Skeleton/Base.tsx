import React from "react";
import classnames from "classnames";
import styles from "./skeleton.module.less";

// --- 基础骨架组件 ---

export const Skeleton = ({
  style,
  className = "",
}: {
  style?: React.CSSProperties;
  className?: string;
}) => (
  <div
    className={classnames(styles['sk-bone'], className)}
    style={style}
  />
);

export const CircleSkeleton = ({
  size,
  style = {},
  className = "",
}: {
  size?: number;
  style?: React.CSSProperties;
  className?: string;
}) => (
  <div
    className={classnames(styles['sk-bone'], styles['sk-circle'], className)}
    style={{
      width: size,
      height: size,
      ...style,
    }}
  />
);

export const TextSkeleton = ({
  width,
  height,
  style = {},
  className = "",
}: {
  width?: string | number;
  height?: string | number;
  style?: React.CSSProperties;
  className?: string;
}) => (
  <div
    className={classnames(styles['sk-bone'], styles['sk-text'], className)}
    style={{
      width: width,
      height: height,
      ...style,
    }}
  />
);

export const RectSkeleton = ({
  width,
  height,
  style = {},
  className = "",
}: {
  width?: string | number;
  height?: string | number;
  style?: React.CSSProperties;
  className?: string;
}) => (
  <div
    className={classnames(styles['sk-bone'], styles['sk-rect'], className)}
    style={{
      width: width,
      height: height,
      ...style,
    }}
  />
);
