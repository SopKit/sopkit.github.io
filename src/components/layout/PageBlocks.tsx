"use client";

/**
 * Page building blocks composed only from Astryx components.
 *
 * This is a client module on purpose. Every Astryx component is itself a
 * client component, so a server component that composed them directly would
 * serialize each Card/Heading/Text element (with all its props) into the RSC
 * payload. Rendering lists here instead means the payload carries only the
 * slim data arrays (name, route, description), while the HTML is still fully
 * server-rendered. Never import the tool registry from this module: pages
 * resolve tools on the server and pass plain objects.
 */
import * as React from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Badge } from "@astryxdesign/core/Badge";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { Container, type ContainerSize } from "@/components/layout/Container";
import { STATIC_ROUTES } from "@/constants/routes";
import { pageHref } from "@/seo/canonical";

import type { ToolCardItem } from "@/components/layout/tool-card-items";

export type { ToolCardItem };

/**
 * Page frame: the single <main> landmark (skip-link target) and width.
 * Pages inside a route-group layout that already renders <main> pass
 * `landmark={false}` so the landmark is never nested.
 */
export function PageMain({
	children,
	size = "xl",
	landmark = true,
}: {
	children: React.ReactNode;
	size?: ContainerSize;
	landmark?: boolean;
}) {
	const Root = landmark ? "main" : "div";
	return (
		<Root id="main-content">
			<Container size={size} className="py-8 sm:py-12">
				<VStack gap={10}>{children}</VStack>
			</Container>
		</Root>
	);
}

/** Visible breadcrumb trail. Structured data is emitted elsewhere. */
export function PageBreadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
	return (
		<Breadcrumbs label="Breadcrumb">
			<BreadcrumbItem href={pageHref(STATIC_ROUTES.HOME)}>Home</BreadcrumbItem>
			{items.map((item, index) =>
				index === items.length - 1 || !item.href ? (
					<BreadcrumbItem key={item.name} isCurrent>
						{item.name}
					</BreadcrumbItem>
				) : (
					<BreadcrumbItem key={item.name} href={pageHref(item.href)}>
						{item.name}
					</BreadcrumbItem>
				),
			)}
		</Breadcrumbs>
	);
}

/** Page introduction with the page's only <h1>. */
export function PageIntro({
	title,
	description,
	eyebrow,
	note,
	facts,
	actions,
	breadcrumbs,
}: {
	title: string;
	description: React.ReactNode;
	eyebrow?: string;
	note?: React.ReactNode;
	facts?: string[];
	actions?: React.ReactNode;
	breadcrumbs?: { name: string; href?: string }[];
}) {
	return (
		<VStack gap={4} maxWidth={760}>
			{breadcrumbs && breadcrumbs.length > 0 ? <PageBreadcrumbs items={breadcrumbs} /> : null}
			{eyebrow ? (
				<HStack>
					<Badge variant="neutral" label={eyebrow} />
				</HStack>
			) : null}
			<Heading level={1} type="display-2" textWrap="balance">
				{title}
			</Heading>
			<Text as="p" type="large" color="secondary" textWrap="pretty">
				{description}
			</Text>
			{note ? (
				<Text as="p" type="supporting" color="secondary">
					{note}
				</Text>
			) : null}
			{facts && facts.length > 0 ? (
				<HStack gap={2} wrap="wrap">
					{facts.map((fact) => (
						<Badge key={fact} variant="neutral" label={fact} />
					))}
				</HStack>
			) : null}
			{actions ? (
				<HStack gap={2} wrap="wrap">
					{actions}
				</HStack>
			) : null}
		</VStack>
	);
}

/** A titled page section with an <h2> and an optional trailing link. */
export function PageSection({
	id,
	title,
	description,
	action,
	children,
}: {
	id?: string;
	title: string;
	description?: React.ReactNode;
	action?: { label: string; href: string };
	children: React.ReactNode;
}) {
	const headingId = id ? `${id}-heading` : undefined;
	return (
		<section id={id} aria-labelledby={headingId}>
			<VStack gap={5}>
				<HStack gap={4} wrap="wrap" hAlign="between" vAlign="end">
					<VStack gap={1} maxWidth={720}>
						<Heading level={2} id={headingId}>
							{title}
						</Heading>
						{description ? (
							<Text as="p" color="secondary">
								{description}
							</Text>
						) : null}
					</VStack>
					{action ? (
						<Link href={pageHref(action.href)} weight="semibold" isStandalone>
							{action.label}
						</Link>
					) : null}
				</HStack>
				{children}
			</VStack>
		</section>
	);
}

/**
 * Grid of tool cards. The tool name is a real text link (crawlable anchor
 * text); the card itself is a plain Astryx Card.
 */
export function ToolCardGrid({
	tools,
	headingLevel = 3,
	minWidth = 260,
}: {
	tools: ToolCardItem[];
	headingLevel?: 2 | 3 | 4;
	minWidth?: number;
}) {
	return (
		<Grid columns={{ minWidth, repeat: "fill" }} gap={3} role="list">
			{tools.map((tool) => (
				<Card key={tool.id} padding={4} height="100%" role="listitem">
					<VStack gap={2}>
						<HStack gap={2} hAlign="between" vAlign="start">
							<Heading level={headingLevel}>
								<Link href={pageHref(tool.route)} color="primary" type="inherit">
									{tool.name}
								</Link>
							</Heading>
							{tool.badge ? <Badge variant="neutral" label={tool.badge} /> : null}
						</HStack>
						{tool.description ? (
							<Text as="p" type="supporting" color="secondary" maxLines={3}>
								{tool.description}
							</Text>
						) : null}
						{tool.meta ? (
							<Text type="supporting" color="secondary">
								{tool.meta}
							</Text>
						) : null}
					</VStack>
				</Card>
			))}
		</Grid>
	);
}

/** Compact two-column link list (name only), for long directories. */
export function ToolLinkList({ tools }: { tools: ToolCardItem[] }) {
	return (
		<Grid columns={{ minWidth: 220, repeat: "fill" }} columnGap={6} rowGap={2} role="list">
			{tools.map((tool) => (
				<div key={tool.id} role="listitem">
					<Link href={pageHref(tool.route)} isStandalone>
						{tool.name}
					</Link>
				</div>
			))}
		</Grid>
	);
}

/** Simple question/answer list that is fully visible in the HTML. */
export function FaqList({ items }: { items: { question: string; answer: React.ReactNode }[] }) {
	return (
		<VStack gap={3}>
			{items.map((item) => (
				<Card key={item.question} padding={4}>
					<VStack gap={2}>
						<Heading level={3}>
							{item.question}
						</Heading>
						<Text as="p" color="secondary">
							{item.answer}
						</Text>
					</VStack>
				</Card>
			))}
		</VStack>
	);
}

/** Long-form explanatory copy in a muted card (hub "about this category"). */
export function ProseCard({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<Card variant="muted" padding={6}>
			<VStack gap={3} maxWidth={820}>
				<Heading level={2}>{title}</Heading>
				{children}
			</VStack>
		</Card>
	);
}

export function Paragraph({ children }: { children: React.ReactNode }) {
	return (
		<Text as="p" color="secondary">
			{children}
		</Text>
	);
}
