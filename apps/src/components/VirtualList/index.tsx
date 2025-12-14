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
import "react-virtualized/styles.css"; // Import styles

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

export interface VirtualListProps {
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
  renderItem: (item: any, index: number) => React.ReactNode;
  emptyComponent?: React.ReactNode;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  loadMoreErrorComponent?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  loadMoreElem?: React.ReactNode;
  handleLoadMore?: () => void;
  useWindowScroll?: boolean;
}

export const VirtualList = forwardRef<any, VirtualListProps>((props, ref) => {
  const {
    dataState,
    dataActions,
    renderItem,
    emptyComponent = <EmptyBlock />,
    loadingComponent = <DefaultLoadingComponent />,
    errorComponent = <ErrorBlock onRefresh={dataActions.refresh} />,
    loadMoreErrorComponent = <DefaultErrorComponent onRetry={dataActions.loadMore} />,
    className = "",
    style,
    loadMoreElem, // Optional custom loading element for infinite scroll
    useWindowScroll = false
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
    // Simple strategy: if list is empty and loading is false, or if we want to force refresh
    // For now, we rely on CellMeasurer to handle updates if keys change.
    // If list is completely replaced, we might want to clear cache.
    if (list.length === 0) {
      cache.current.clearAll();
    }
  }, [list]);

  // Reset cache when switching scroll modes to ensure correct measurements
  useEffect(() => {
    cache.current.clearAll();
    listRef.current?.recomputeRowHeights();
  }, [useWindowScroll]);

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

  const rowCount = list.length + (hasMore || (error && list.length > 0) ? 1 : 0);

  const rowRenderer: ListRowRenderer = ({ index, key, parent, style }) => {
    if (index === list.length) {
      // Load more row
      return (
        <CellMeasurer cache={cache.current} columnIndex={0} key={key} rowIndex={index} parent={parent}>
          {({ registerChild }) => (
            <div ref={registerChild as any} style={style}>
              {error ? (
                loadMoreErrorComponent
              ) : (
                <InfiniteScroll
                  loadMore={async () => {
                    await dataActions.loadMore();
                  }}
                  hasMore={hasMore}
                >
                  {loadMoreElem || <span>Loading...</span>}
                </InfiniteScroll>
              )}
            </div>
          )}
        </CellMeasurer>
      );
    }

    const item = list[index];
    return (
      <CellMeasurer cache={cache.current} columnIndex={0} key={key} rowIndex={index} parent={parent}>
        {({ registerChild }) => (
          // We need to pass style to the wrapper, but CellMeasurer needs the content to be measured.
          // react-virtualized passes absolute positioning in style.
          <div ref={registerChild as any} style={style} className="virtual-list-row">
            {/* We render the item. If item size changes, we might need to remeasure. 
                    Usually renderItem should be stable for the same data. */}
            {renderItem(item, index)}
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
      className={className}
      style={useWindowScroll ? { overflowX: "hidden", overflowY: "hidden" } : style}
    />
  );

  if (useWindowScroll) {
    return (
      <WindowScroller>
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

VirtualList.displayName = "VirtualList";
