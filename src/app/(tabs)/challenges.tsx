/**
 * درب السيرة (بديل التحديات): خريطة على ورق قديم لـ٣٠ محطة من السيرة بالترتيب،
 * لكل محطة نبذة، ثم مراحل أسئلة (اختيارات، صح أو خطأ، تحدّي) بمصادرها. الخطأ ينقص قلباً، والقلوب الثلاثة تتجدد يومياً.
 */
import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { TabBarSafeArea } from "../../components/TabBarSafeArea";
import { SeerahMap } from "../../components/seerah/SeerahMap";
import { StationQuiz } from "../../components/seerah/StationQuiz";
import { PARCHMENT } from "../../components/seerah/parchment";
import type { QuizNode } from "../../components/seerah/parchment";

export default function SeerahPathScreen() {
  const [node, setNode] = useState<QuizNode | null>(null);
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar style="auto" />
      <TabBarSafeArea>
        {node ? <StationQuiz key={node.id} node={node} onExit={() => setNode(null)} /> : <SeerahMap onOpen={setNode} />}
      </TabBarSafeArea>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PARCHMENT.paper },
});
