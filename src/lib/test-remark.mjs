export function testRemark() {
  return (tree) => {
    console.log('[TEST-REMARK] plugin called with children:', tree.children?.length);
  };
}
