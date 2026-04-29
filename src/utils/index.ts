import type { Post } from '~/types'
import fs from 'node:fs'
import path from 'node:path'
import { getCollection } from 'astro:content'
import dayjs from 'dayjs'
import MarkdownIt from 'markdown-it'
import sanitizeHtml from 'sanitize-html'

// 用于生成 shortId 的字符集（去除易混淆字符：0, O, 1, l, I）
const ALPHABET = '23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ'
const SHORT_ID_LENGTH = 8

// JSON 映射文件路径
const SHORTID_MAP_PATH = path.resolve(process.cwd(), 'src/.config/shortid-map.json')

/**
 * 加载 shortId 映射文件
 */
function loadShortIdMap(): { categories: Record<string, string>, tags: Record<string, string> } {
  try {
    if (fs.existsSync(SHORTID_MAP_PATH)) {
      const content = fs.readFileSync(SHORTID_MAP_PATH, 'utf-8')
      return JSON.parse(content)
    }
  }
  catch (error) {
    console.warn('Failed to load shortid-map.json:', error)
  }
  return { categories: {}, tags: {} }
}

/**
 * 保存 shortId 映射到文件
 */
function saveShortIdMap(map: { categories: Record<string, string>, tags: Record<string, string> }): void {
  try {
    fs.writeFileSync(SHORTID_MAP_PATH, JSON.stringify(map, null, 2), 'utf-8')
  }
  catch (error) {
    console.warn('Failed to save shortid-map.json:', error)
  }
}

/**
 * 生成指定长度的随机 shortId
 * @param length ID 长度，默认为 8
 * @returns 随机 shortId
 */
export function generateShortId(length: number = SHORT_ID_LENGTH): string {
  let id = ''
  for (let i = 0; i < length; i++) {
    id += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  }
  return id
}

// 缓存已使用的 shortId，用于避免重复
let usedShortIds: Set<string> | null = null

/**
 * 获取所有已使用的 shortId
 */
async function getUsedShortIds(): Promise<Set<string>> {
  if (usedShortIds)
    return usedShortIds

  usedShortIds = new Set()

  // 收集所有文章的 shortId
  const posts = await getPosts()
  for (const post of posts) {
    if (post.data.shortId) {
      usedShortIds.add(post.data.shortId)
    }
  }

  // 收集所有分类和标签的 shortId（从 JSON 文件）
  const map = loadShortIdMap()
  Object.values(map.categories).forEach(id => usedShortIds!.add(id))
  Object.values(map.tags).forEach(id => usedShortIds!.add(id))

  return usedShortIds
}

/**
 * 生成唯一的 shortId
 * @returns 未使用的唯一 shortId
 */
export async function generateUniqueShortId(): Promise<string> {
  const used = await getUsedShortIds()
  let id: string
  do {
    id = generateShortId()
  } while (used.has(id))
  used.add(id)
  return id
}

// 内存缓存，避免重复读取
const categoryShortIdCache = new Map<string, string>()
const tagShortIdCache = new Map<string, string>()

/**
 * 获取分类的 shortId（同步版本，用于组件）
 * @param category 分类名称
 * @returns shortId 或 null（如果不存在）
 */
export function getCategoryShortIdSync(category: string): string | null {
  // 从 JSON 文件加载
  const map = loadShortIdMap()
  if (map.categories[category]) {
    return map.categories[category]
  }

  return null
}

/**
 * 获取分类的 shortId，如果不存在则生成并保存
 * @param category 分类名称
 * @returns shortId
 */
export async function getCategoryShortId(category: string): Promise<string> {
  // 检查缓存
  if (categoryShortIdCache.has(category)) {
    return categoryShortIdCache.get(category)!
  }

  // 尝试同步获取
  const syncResult = getCategoryShortIdSync(category)
  if (syncResult) {
    categoryShortIdCache.set(category, syncResult)
    return syncResult
  }

  // 生成新的 shortId
  const shortId = await generateUniqueShortId()
  categoryShortIdCache.set(category, shortId)

  // 保存到 JSON 文件
  const map = loadShortIdMap()
  map.categories[category] = shortId
  saveShortIdMap(map)

  return shortId
}

/**
 * 通过 shortId 查找分类名称
 * @param shortId shortId
 * @returns 分类名称或 null
 */
export function getCategoryByShortId(shortId: string): string | null {
  // 从 JSON 文件查找
  const map = loadShortIdMap()
  for (const [name, id] of Object.entries(map.categories)) {
    if (id === shortId)
      return name
  }

  return null
}

/**
 * 获取标签的 shortId（同步版本，用于组件）
 * @param tag 标签名称
 * @returns shortId 或 null（如果不存在）
 */
export function getTagShortIdSync(tag: string): string | null {
  // 从 JSON 文件加载
  const map = loadShortIdMap()
  if (map.tags[tag]) {
    return map.tags[tag]
  }

  return null
}

/**
 * 获取标签的 shortId，如果不存在则生成并保存
 * @param tag 标签名称
 * @returns shortId
 */
export async function getTagShortId(tag: string): Promise<string> {
  // 检查缓存
  if (tagShortIdCache.has(tag)) {
    return tagShortIdCache.get(tag)!
  }

  // 尝试同步获取
  const syncResult = getTagShortIdSync(tag)
  if (syncResult) {
    tagShortIdCache.set(tag, syncResult)
    return syncResult
  }

  // 生成新的 shortId
  const shortId = await generateUniqueShortId()
  tagShortIdCache.set(tag, shortId)

  // 保存到 JSON 文件
  const map = loadShortIdMap()
  map.tags[tag] = shortId
  saveShortIdMap(map)

  return shortId
}

/**
 * 通过 shortId 查找标签名称
 * @param shortId shortId
 * @returns 标签名称或 null
 */
export function getTagByShortId(shortId: string): string | null {
  // 从 JSON 文件查找
  const map = loadShortIdMap()
  for (const [name, id] of Object.entries(map.tags)) {
    if (id === shortId)
      return name
  }

  return null
}

function collectTaxonomy(
  posts: Post[],
  extractor: (post: Post) => string[] | undefined,
): Map<string, Post[]> {
  const taxonomy = new Map<string, Post[]>()

  for (const post of posts) {
    const items = extractor(post)
    if (items && items.length > 0) {
      for (const item of items) {
        const postList = taxonomy.get(item) || []
        postList.push(post)
        taxonomy.set(item, postList)
      }
    }
  }

  return taxonomy
}

/**
 * 获取所有分类及其 shortId
 */
export async function getCategoriesWithShortId(): Promise<Map<string, { name: string, shortId: string, posts: Post[] }>> {
  const posts = await getPosts()
  const categories = collectTaxonomy(posts, post => post.data.categories)

  const result = new Map<string, { name: string, shortId: string, posts: Post[] }>()
  for (const [name, postList] of categories) {
    const shortId = await getCategoryShortId(name)
    result.set(shortId, { name, shortId, posts: postList })
  }

  return result
}

/**
 * 获取所有标签及其 shortId
 */
export async function getTagsWithShortId(): Promise<Map<string, { name: string, shortId: string, posts: Post[] }>> {
  const posts = await getPosts()
  const tags = collectTaxonomy(posts, post => post.data.tags)

  const result = new Map<string, { name: string, shortId: string, posts: Post[] }>()
  for (const [name, postList] of tags) {
    const shortId = await getTagShortId(name)
    result.set(shortId, { name, shortId, posts: postList })
  }

  return result
}

export async function getCategories() {
  const posts = await getPosts()
  return collectTaxonomy(posts, post => post.data.categories)
}

export async function getTags() {
  const posts = await getPosts()
  return collectTaxonomy(posts, post => post.data.tags)
}

export async function getPosts(isArchivePage = false) {
  const posts = await getCollection('posts')

  posts.sort((a, b) => {
    if (isArchivePage) {
      return dayjs(a.data.pubDate).isBefore(dayjs(b.data.pubDate)) ? 1 : -1
    }

    const aDate = a.data.modDate ? dayjs(a.data.modDate) : dayjs(a.data.pubDate)
    const bDate = b.data.modDate ? dayjs(b.data.modDate) : dayjs(b.data.pubDate)

    return aDate.isBefore(bDate) ? 1 : -1
  })

  if (import.meta.env.PROD) {
    return posts.filter(post => post.data.draft !== true)
  }

  return posts
}

const parser = new MarkdownIt()
export function getPostDescription(post: Post) {
  if (post.data.description) {
    return post.data.description
  }

  const html = parser.render(post.body || '')
  const sanitized = sanitizeHtml(html, { allowedTags: [] })
  return sanitized.slice(0, 400)
}

export function formatDate(date: Date, format: string = 'YYYY-MM-DD') {
  return dayjs(date).format(format)
}

export function getPathFromCategory(
  category: string,
  category_map: { name: string, path: string }[],
) {
  const mappingPath = category_map.find(l => l.name === category)
  return mappingPath ? mappingPath.path : category
}
