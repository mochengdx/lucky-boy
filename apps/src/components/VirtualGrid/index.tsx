import { ErrorBlock as AntdErrorBlock, Button, InfiniteScroll } from "antd-mobile";
import React, { forwardRef, useEffect, useRef } from "react";
import {
  AutoSizer,
  CellMeasurer,
  CellMeasurerCache,
  List,
  WindowScroller,
  type ListRowRenderer
} from "react-virtualized";
import "react-virtualized/styles.css";

// Default Components
const EmptyBlock = () => <div className="p-4 text-center text-gray-500">暂无数据</div>;
const DefaultLoadingComponent = () => <div className="p-4 text-center text-gray-500">加载中...</div>;
const DefaultErrorComponent = ({ onRetry }: { onRetry: () => void }) => (
  <div className="p-4 text-center text-red-500">
    加载失败{" "}
    <span onClick={onRetry} className="text-blue-500 cursor-pointer underline">
      重试
    </span>
  </div>
);
const ErrorBlock = ({ onRefresh }: { onRefresh: () => void }) => (
  <div className="p-4 flex flex-col items-center justify-center h-full">
    <AntdErrorBlock status="default" title="加载失败" description="请检查网络后重试" />
    <Button color="primary" size="small" onClick={onRefresh} className="mt-2">
      刷新
    </Button>
  </div>
);

export interface VirtualGridProps {
  dataState: {
    list: any[];
    loading: boolean;
    error: any;
    hasMore: boolean;
  };
  dataActions: {
    refresh: () => void;
    loadMore: () => Promise<void> | void;
  };
  columnCount?: number;
  columnWidth?: number | "auto";
  rowHeight?: number | "auto";
  overscanRowCount?: number;
  renderItem: (item: any, index: number) => React.ReactNode;
  emptyComponent?: React.ReactNode;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  loadMoreErrorComponent?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  isScrollDisabled?: boolean;
  gridConfig?: React.CSSProperties;
  onItemClick?: (item: any, index: number) => void;
  loadMoreElem?: React.ReactNode;
  handleLoadMore?: () => void;
  scrollElementRef?: React.Ref<any>;
  useWindowScroll?: boolean;
}

export const VirtualGrid = forwardRef<any, VirtualGridProps>((props, ref) => {
  const {
    dataState,
    dataActions,
    columnCount = 2,
    columnWidth = "auto",
    // rowHeight = "auto",
    overscanRowCount = 10,
    renderItem,
    emptyComponent = <EmptyBlock />,
    loadingComponent = <DefaultLoadingComponent />,
    errorComponent = <ErrorBlock onRefresh={dataActions.refresh} />,
    loadMoreErrorComponent = <DefaultErrorComponent onRetry={dataActions.loadMore} />,
    className = "",
    style,
    isScrollDisabled,
    gridConfig,
    onItemClick,
    loadMoreElem,
    handleLoadMore,
    scrollElementRef,
    useWindowScroll = false,
    ...restProps
  } = props;

  const { list, loading, error, hasMore } = dataState;
  const cache = useRef(
    new CellMeasurerCache({
      fixedWidth: true,
      defaultHeight: 100
    })
  );

  const listRef = useRef<List>(null);

  React.useImperativeHandle(ref, () => ({
    scrollToRow: (index: number) => listRef.current?.scrollToRow(index),
    forceUpdateGrid: () => listRef.current?.forceUpdateGrid(),
    recomputeRowHeights: (index?: number) => {
      cache.current.clearAll();
      listRef.current?.recomputeRowHeights(index);
    }
  }));

  // Reset cache when list changes significantly or refresh
  useEffect(() => {
    if (list.length === 0) {
      cache.current.clearAll();
    }
  }, [list]);

  // Reset cache when switching scroll modes or column count changes
  useEffect(() => {
    cache.current.clearAll();
    listRef.current?.recomputeRowHeights();
  }, [useWindowScroll, columnCount]);

  if (error && list.length === 0) {
    return (
      <div className={className} style={style}>
        {errorComponent}
      </div>
    );
  }

  if (loading && list.length === 0) {
    return (
      <div className={className} style={style}>
        {loadingComponent}
      </div>
    );
  }

  if (!loading && !error && list.length === 0) {
    return (
      <div className={className} style={style}>
        {emptyComponent}
      </div>
    );
  }

  // Calculate row count
  // Rows needed for items = Math.ceil(list.length / columnCount)
  // Plus one for load more if needed
  const itemRows = Math.ceil(list.length / columnCount);
  const showLoadMore = hasMore || (error && list.length > 0);
  const rowCount = itemRows + (showLoadMore ? 1 : 0);

  const rowRenderer: ListRowRenderer = ({ index, key, parent, style }) => {
    // Check if it is the load more row
    if (index === itemRows && showLoadMore) {
      return (
        <CellMeasurer cache={cache.current} columnIndex={0} key={key} rowIndex={index} parent={parent}>
          {({ registerChild }) => (
            <div style={style}>
              <div ref={registerChild as any}>
                {error ? (
                  loadMoreErrorComponent
                ) : (
                  <InfiniteScroll
                    loadMore={async () => {
                      const loadFn = handleLoadMore || dataActions.loadMore;
                      await loadFn();
                    }}
                    hasMore={hasMore}
                  >
                    {loadMoreElem || <span>Loading...</span>}
                  </InfiniteScroll>
                )}
              </div>
            </div>
          )}
        </CellMeasurer>
      );
    }

    // Render Grid Row
    const startIndex = index * columnCount;
    const items: React.ReactNode[] = [];
    const itemStyle = columnWidth === "auto" ? { flex: 1, minWidth: 0 } : { width: columnWidth, flex: "none" };

    for (let i = 0; i < columnCount; i++) {
      const itemIndex = startIndex + i;
      if (itemIndex < list.length) {
        const item = list[itemIndex];
        items.push(
          <div
            key={itemIndex}
            style={itemStyle} // Ensure items share space equally or use fixed width
            onClick={() => onItemClick?.(item, itemIndex)}
          >
            {renderItem(item, itemIndex)}
          </div>
        );
      } else {
        // Placeholder for empty slots in the last row
        items.push(<div key={`empty-${i}`} style={itemStyle} />);
      }
    }

    return (
      <CellMeasurer cache={cache.current} columnIndex={0} key={key} rowIndex={index} parent={parent}>
        {({ registerChild }) => (
          <div style={style} className="virtual-grid-row-wrapper">
            <div
              ref={registerChild as any}
              style={{
                display: "flex",
                flexDirection: "row",
                gap: 8, // Default gap, can be overridden by gridConfig
                ...gridConfig
              }}
            >
              {items}
            </div>
          </div>
        )}
      </CellMeasurer>
    );
  };

  const renderList = ({ width, height, isScrolling, onChildScroll, scrollTop }: any) => (
    <List
      ref={listRef}
      autoHeight={useWindowScroll}
      height={height}
      isScrolling={isScrolling}
      onScroll={onChildScroll}
      scrollTop={scrollTop}
      width={width}
      rowCount={rowCount}
      rowHeight={cache.current.rowHeight}
      rowRenderer={rowRenderer}
      deferredMeasurementCache={cache.current}
      overscanRowCount={overscanRowCount}
      className={className}
      style={
        useWindowScroll
          ? { overflowX: "hidden", overflowY: "hidden", ...style }
          : { overflowX: "hidden", overflowY: isScrollDisabled ? "hidden" : "auto", ...style }
      }
      {...restProps}
    />
  );

  if (useWindowScroll) {
    const scrollElement = (scrollElementRef as React.RefObject<any>)?.current || window;
    return (
      <WindowScroller scrollElement={scrollElement}>
        {({ height, isScrolling, onChildScroll, scrollTop }) => (
          <AutoSizer disableHeight>
            {({ width }) => renderList({ width, height, isScrolling, onChildScroll, scrollTop })}
          </AutoSizer>
        )}
      </WindowScroller>
    );
  }

  return (
    <div style={{ height: "100%", width: "100%", ...style }} className={className}>
      <AutoSizer>{({ width, height }) => renderList({ width, height })}</AutoSizer>
    </div>
  );
});

VirtualGrid.displayName = "VirtualGrid";
